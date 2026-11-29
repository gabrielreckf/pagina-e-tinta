from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.core.errors import ErroAPI
from app.models.avaliacao import Avaliacao
from app.models.item_pedido import ItemPedido
from app.models.pedido import Pedido
from app.models.produto import Produto


def anexar_resumo(session: Session, produtos: list[Produto]) -> None:
    for produto in produtos:
        produto.media_nota = None
        produto.total_avaliacoes = 0
    if not produtos:
        return
    ids = [produto.id for produto in produtos]
    linhas = session.execute(
        select(
            Avaliacao.produto_id,
            func.avg(Avaliacao.nota),
            func.count(Avaliacao.id),
        )
        .where(Avaliacao.produto_id.in_(ids))
        .group_by(Avaliacao.produto_id)
    ).all()
    por_id = {produto.id: produto for produto in produtos}
    for produto_id, media, total in linhas:
        produto = por_id[produto_id]
        produto.media_nota = float(Decimal(media).quantize(Decimal("0.1")))
        produto.total_avaliacoes = int(total)


def listar(session: Session, produto_id: int) -> list[Avaliacao]:
    stmt = (
        select(Avaliacao)
        .options(selectinload(Avaliacao.usuario))
        .where(Avaliacao.produto_id == produto_id)
        .order_by(Avaliacao.criado_em.desc())
    )
    return list(session.scalars(stmt).all())


def comprou_entregue(session: Session, usuario_id: int, produto_id: int) -> bool:
    stmt = (
        select(ItemPedido.id)
        .join(Pedido, Pedido.id == ItemPedido.pedido_id)
        .where(
            ItemPedido.produto_id == produto_id,
            Pedido.usuario_id == usuario_id,
            Pedido.status == "entregue",
        )
        .limit(1)
    )
    return session.scalar(stmt) is not None


def ja_avaliou(session: Session, usuario_id: int, produto_id: int) -> bool:
    stmt = select(Avaliacao.id).where(
        Avaliacao.usuario_id == usuario_id,
        Avaliacao.produto_id == produto_id,
    )
    return session.scalar(stmt) is not None


def criar(
    session: Session,
    *,
    usuario_id: int,
    produto_id: int,
    nota: int,
    comentario: str,
) -> Avaliacao:
    if not comprou_entregue(session, usuario_id, produto_id):
        raise ErroAPI(
            403,
            "SEM_PERMISSAO",
            "Só quem recebeu o livro pode avaliar.",
        )
    if ja_avaliou(session, usuario_id, produto_id):
        raise ErroAPI(409, "CONFLITO", "Você já avaliou este livro.")
    avaliacao = Avaliacao(
        usuario_id=usuario_id,
        produto_id=produto_id,
        nota=nota,
        comentario=comentario,
    )
    session.add(avaliacao)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise ErroAPI(409, "CONFLITO", "Você já avaliou este livro.") from None
    session.refresh(avaliacao)
    return avaliacao
