from collections import defaultdict
from decimal import Decimal

from sqlalchemy import String, cast, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.errors import ErroAPI
from app.models.item_pedido import ItemPedido
from app.models.pedido import Pedido
from app.models.produto import Produto
from app.models.usuario import Usuario
from app.schemas.pedido import STATUS_VALIDOS
from app.services import cupom_service

TRANSICOES: dict[str, set[str]] = {
    "aguardando_pagamento": {"pago", "cancelado"},
    "pago": {"enviado", "cancelado"},
    "enviado": {"entregue"},
    "entregue": set(),
    "cancelado": set(),
}


def _opcoes_itens():
    return (
        selectinload(Pedido.itens)
        .selectinload(ItemPedido.produto)
        .selectinload(Produto.categoria)
    )


def _carregar_pedido(session: Session, pedido_id: int, *, com_usuario: bool = False) -> Pedido:
    opcoes = [
        _opcoes_itens(),
        selectinload(Pedido.cupom),
    ]
    if com_usuario:
        opcoes.append(selectinload(Pedido.usuario))
    stmt = select(Pedido).options(*opcoes).where(Pedido.id == pedido_id)
    pedido = session.scalars(stmt).first()
    if pedido is None:
        raise ErroAPI(404, "NAO_ENCONTRADO", "Pedido não encontrado.")
    return pedido


def fechar(
    session: Session,
    usuario: Usuario,
    itens: list[tuple[int, int]],
    cupom_codigo: str | None = None,
) -> Pedido:
    if not itens:
        raise ErroAPI(422, "CARRINHO_VAZIO", "O carrinho está vazio.")

    agregado: dict[int, int] = defaultdict(int)
    for produto_id, quantidade in itens:
        agregado[produto_id] += quantidade

    pedido_id: int | None = None

    try:
        produto_ids = sorted(agregado.keys())
        linhas: list[tuple[Produto, int]] = []
        for pid in produto_ids:
            stmt = select(Produto).where(Produto.id == pid).with_for_update()
            produto = session.scalars(stmt).first()
            quantidade = agregado[pid]
            if produto is None or not produto.ativo:
                raise ErroAPI(404, "NAO_ENCONTRADO", "Produto indisponível.")
            if quantidade > produto.estoque:
                raise ErroAPI(
                    409,
                    "SEM_ESTOQUE",
                    f"Estoque insuficiente para {produto.nome}.",
                )
            linhas.append((produto, quantidade))

        valor_total = Decimal("0.00")
        itens_gravados: list[tuple[Produto, int, Decimal]] = []
        for produto, quantidade in linhas:
            preco_unitario = produto.preco.quantize(Decimal("0.01"))
            valor_total += preco_unitario * quantidade
            produto.estoque -= quantidade
            itens_gravados.append((produto, quantidade, preco_unitario))

        valor_itens = valor_total.quantize(Decimal("0.01"))
        valor_desconto = Decimal("0.00")
        cupom_id = None
        codigo = (cupom_codigo or "").strip()
        if codigo:
            cupom, valor_desconto = cupom_service.reservar(session, codigo, valor_itens)
            cupom_id = cupom.id
        valor_total = (valor_itens - valor_desconto).quantize(Decimal("0.01"))
        pedido = Pedido(
            usuario_id=usuario.id,
            status="aguardando_pagamento",
            valor_total=valor_total,
            valor_desconto=valor_desconto,
            cupom_id=cupom_id,
        )
        session.add(pedido)
        session.flush()
        pedido_id = pedido.id

        for produto, quantidade, preco_unitario in itens_gravados:
            session.add(
                ItemPedido(
                    pedido_id=pedido_id,
                    produto_id=produto.id,
                    quantidade=quantidade,
                    preco_unitario=preco_unitario,
                )
            )
        session.commit()
    except ErroAPI:
        session.rollback()
        raise
    except Exception:
        session.rollback()
        raise

    return _carregar_pedido(session, pedido_id)


def listar_meus(session: Session, usuario_id: int) -> list[Pedido]:
    stmt = (
        select(Pedido)
        .options(
            _opcoes_itens(),
            selectinload(Pedido.cupom),
        )
        .where(Pedido.usuario_id == usuario_id)
        .order_by(Pedido.criado_em.desc())
    )
    return list(session.scalars(stmt).unique().all())


def listar_admin(
    session: Session,
    *,
    status: str | None,
    busca: str | None,
    pagina: int,
    por_pagina: int,
) -> tuple[list[Pedido], int]:
    condicoes = []
    if status is not None:
        condicoes.append(Pedido.status == status)
    if busca:
        termo = f"%{busca}%"
        condicoes.append(
            or_(
                cast(Pedido.id, String).ilike(termo),
                Pedido.usuario.has(Usuario.nome.ilike(termo)),
                Pedido.usuario.has(Usuario.email.ilike(termo)),
                Pedido.itens.any(ItemPedido.produto.has(Produto.nome.ilike(termo))),
            )
        )

    count_stmt = select(func.count()).select_from(Pedido)
    lista_stmt = (
        select(Pedido)
        .options(
            _opcoes_itens(),
            selectinload(Pedido.usuario),
            selectinload(Pedido.cupom),
        )
        .order_by(Pedido.criado_em.desc())
        .offset((pagina - 1) * por_pagina)
        .limit(por_pagina)
    )
    if condicoes:
        count_stmt = count_stmt.where(*condicoes)
        lista_stmt = lista_stmt.where(*condicoes)

    total = session.scalar(count_stmt) or 0
    itens = list(session.scalars(lista_stmt).unique().all())
    return itens, total


def alterar_status(session: Session, pedido_id: int, novo_status: str) -> Pedido:
    if novo_status not in STATUS_VALIDOS:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Dados inválidos.")

    try:
        stmt = (
            select(Pedido)
            .options(selectinload(Pedido.itens))
            .where(Pedido.id == pedido_id)
            .with_for_update()
        )
        pedido = session.scalars(stmt).first()
        if pedido is None:
            raise ErroAPI(404, "NAO_ENCONTRADO", "Pedido não encontrado.")

        permitidos = TRANSICOES.get(pedido.status, set())
        if novo_status not in permitidos:
            raise ErroAPI(409, "STATUS_INVALIDO", "Transição de status inválida.")

        if novo_status == "cancelado" and pedido.status in ("aguardando_pagamento", "pago"):
            itens_ordem = sorted(pedido.itens, key=lambda item: item.produto_id)
            for item in itens_ordem:
                produto_stmt = (
                    select(Produto).where(Produto.id == item.produto_id).with_for_update()
                )
                produto = session.scalars(produto_stmt).first()
                if produto is not None:
                    produto.estoque += item.quantidade
            if pedido.cupom_id is not None:
                cupom_service.devolver_uso(session, pedido.cupom_id)

        pedido.status = novo_status
        session.commit()
    except ErroAPI:
        session.rollback()
        raise
    except Exception:
        session.rollback()
        raise

    return _carregar_pedido(session, pedido_id, com_usuario=True)