from decimal import Decimal

from sqlalchemy import and_, case, func, select
from sqlalchemy.orm import Session, joinedload

from app.core.errors import ErroAPI
from app.models.categoria import Categoria
from app.models.item_pedido import ItemPedido
from app.models.produto import Produto

def _livro_nao_encontrado() -> ErroAPI:
    return ErroAPI(404, "NAO_ENCONTRADO", "Livro não encontrado.")


def _categoria_disponivel(session: Session, categoria_id: int) -> Categoria:
    categoria = session.get(Categoria, categoria_id)
    if categoria is None or not categoria.ativo:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Categoria indisponível.")
    return categoria


def _filtro_listagem(
    *,
    somente_ativos: bool,
    busca: str | None,
    categoria_id: int | None,
):
    condicoes = []
    if somente_ativos:
        condicoes.append(Produto.ativo.is_(True))
    if busca:
        condicoes.append(Produto.nome.ilike(f"%{busca}%"))
    if categoria_id is not None:
        condicoes.append(Produto.categoria_id == categoria_id)
    return condicoes


def _ordem_status():
    return case(
        (and_(Produto.ativo.is_(True), Produto.estoque > 0), 0),
        (Produto.ativo.is_(True), 1),
        else_=2,
    )


def _ordenacao_listagem(ordenacao: str):
    if ordenacao == "preco_asc":
        return (Produto.preco.asc(), Produto.nome.asc())
    if ordenacao == "preco_desc":
        return (Produto.preco.desc(), Produto.nome.asc())
    if ordenacao == "estoque_asc":
        return (Produto.estoque.asc(), Produto.nome.asc())
    if ordenacao == "estoque_desc":
        return (Produto.estoque.desc(), Produto.nome.asc())
    if ordenacao == "categoria_asc":
        return (Categoria.nome.asc(), Produto.nome.asc())
    if ordenacao == "categoria_desc":
        return (Categoria.nome.desc(), Produto.nome.asc())
    if ordenacao == "status_asc":
        return (_ordem_status().asc(), Produto.nome.asc())
    if ordenacao == "status_desc":
        return (_ordem_status().desc(), Produto.nome.asc())
    if ordenacao == "recentes":
        return (Produto.criado_em.desc(), Produto.id.desc())
    return (Produto.nome.asc(),)


def listar(
    session: Session,
    *,
    somente_ativos: bool,
    busca: str | None,
    categoria_id: int | None,
    ordenacao: str,
    pagina: int,
    por_pagina: int,
) -> tuple[list[Produto], int]:
    condicoes = _filtro_listagem(
        somente_ativos=somente_ativos,
        busca=busca,
        categoria_id=categoria_id,
    )
    count_stmt = select(func.count()).select_from(Produto)
    lista_stmt = (
        select(Produto)
        .options(joinedload(Produto.categoria))
        .order_by(*_ordenacao_listagem(ordenacao))
        .offset((pagina - 1) * por_pagina)
        .limit(por_pagina)
    )
    if ordenacao.startswith("categoria_"):
        lista_stmt = lista_stmt.join(Categoria, Produto.categoria_id == Categoria.id)
    if condicoes:
        count_stmt = count_stmt.where(*condicoes)
        lista_stmt = lista_stmt.where(*condicoes)
    total = session.scalar(count_stmt) or 0
    itens = list(session.scalars(lista_stmt).unique().all())
    return itens, total


def _ativos_na_ordem(session: Session, ids: list[int]) -> list[Produto]:
    if not ids:
        return []
    stmt = (
        select(Produto)
        .options(joinedload(Produto.categoria))
        .where(Produto.id.in_(ids), Produto.ativo.is_(True))
    )
    por_id = {produto.id: produto for produto in session.scalars(stmt).unique().all()}
    return [por_id[item_id] for item_id in ids if item_id in por_id]


def relacionados(session: Session, produto: Produto, limite: int = 4) -> list[Produto]:
    stmt = (
        select(Produto.id)
        .where(
            Produto.ativo.is_(True),
            Produto.categoria_id == produto.categoria_id,
            Produto.id != produto.id,
        )
        .order_by(Produto.nome)
        .limit(limite)
    )
    ids = list(session.scalars(stmt).all())
    return _ativos_na_ordem(session, ids)


def comprados_juntos(session: Session, produto_id: int, limite: int = 4) -> list[Produto]:
    pedidos = select(ItemPedido.pedido_id).where(ItemPedido.produto_id == produto_id)
    stmt = (
        select(ItemPedido.produto_id)
        .where(
            ItemPedido.pedido_id.in_(pedidos),
            ItemPedido.produto_id != produto_id,
        )
        .group_by(ItemPedido.produto_id)
        .order_by(func.count().desc(), ItemPedido.produto_id)
        .limit(limite)
    )
    ids = list(session.scalars(stmt).all())
    return _ativos_na_ordem(session, ids)


def obter_ativo(session: Session, produto_id: int) -> Produto:
    stmt = (
        select(Produto)
        .options(joinedload(Produto.categoria))
        .where(Produto.id == produto_id, Produto.ativo.is_(True))
    )
    produto = session.scalars(stmt).first()
    if produto is None:
        raise _livro_nao_encontrado()
    return produto


def _obter_por_id(session: Session, produto_id: int) -> Produto:
    stmt = (
        select(Produto)
        .options(joinedload(Produto.categoria))
        .where(Produto.id == produto_id)
    )
    produto = session.scalars(stmt).first()
    if produto is None:
        raise _livro_nao_encontrado()
    return produto


def criar(
    session: Session,
    *,
    nome: str,
    descricao: str,
    preco: Decimal,
    estoque: int,
    imagem_url: str | None,
    ativo: bool,
    categoria_id: int,
) -> Produto:
    _categoria_disponivel(session, categoria_id)
    preco_gravado = preco.quantize(Decimal("0.01"))
    produto = Produto(
        nome=nome,
        descricao=descricao,
        preco=preco_gravado,
        estoque=estoque,
        imagem_url=imagem_url,
        ativo=ativo,
        categoria_id=categoria_id,
    )
    session.add(produto)
    try:
        session.commit()
    except Exception:
        session.rollback()
        raise
    session.refresh(produto)
    produto = _obter_por_id(session, produto.id)
    return produto


def atualizar(
    session: Session,
    produto_id: int,
    *,
    nome: str,
    descricao: str,
    preco: Decimal,
    estoque: int,
    imagem_url: str | None,
    ativo: bool,
    categoria_id: int,
) -> Produto:
    produto = session.get(Produto, produto_id)
    if produto is None:
        raise _livro_nao_encontrado()
    _categoria_disponivel(session, categoria_id)
    preco_gravado = preco.quantize(Decimal("0.01"))
    produto.nome = nome
    produto.descricao = descricao
    produto.preco = preco_gravado
    produto.estoque = estoque
    produto.imagem_url = imagem_url
    produto.ativo = ativo
    produto.categoria_id = categoria_id
    try:
        session.commit()
    except Exception:
        session.rollback()
        raise
    return _obter_por_id(session, produto_id)


def desativar(session: Session, produto_id: int) -> None:
    produto = session.get(Produto, produto_id)
    if produto is None:
        raise _livro_nao_encontrado()
    produto.ativo = False
    try:
        session.commit()
    except Exception:
        session.rollback()
        raise