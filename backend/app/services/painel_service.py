from datetime import date, datetime, time, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ErroAPI
from app.models.item_pedido import ItemPedido
from app.models.pedido import Pedido
from app.models.produto import Produto

ZONA = ZoneInfo("America/Sao_Paulo")
STATUS_FATURADOS = ("pago", "enviado", "entregue")


def periodo_padrao() -> tuple[date, date]:
    hoje = datetime.now(ZONA).date()
    return hoje.replace(day=1), hoje


def validar_periodo(de: date, ate: date) -> None:
    if ate < de:
        raise ErroAPI(422, "DADOS_INVALIDOS", "A data final precisa ser depois do início.")
    if (ate - de).days > 366:
        raise ErroAPI(422, "DADOS_INVALIDOS", "O período pode ter no máximo 366 dias.")


def _limites(de: date, ate: date) -> tuple[datetime, datetime]:
    inicio = datetime.combine(de, time.min, ZONA)
    fim = datetime.combine(ate + timedelta(days=1), time.min, ZONA)
    return inicio, fim


def resumir(session: Session, de: date, ate: date) -> tuple[Decimal, int, list[tuple]]:
    validar_periodo(de, ate)
    inicio, fim = _limites(de, ate)
    pedidos = (
        Pedido.status.in_(STATUS_FATURADOS),
        Pedido.criado_em >= inicio,
        Pedido.criado_em < fim,
    )
    faturamento = session.scalar(
        select(func.coalesce(func.sum(Pedido.valor_total), 0)).where(*pedidos)
    )
    total_pedidos = session.scalar(
        select(func.count()).select_from(Pedido).where(*pedidos)
    ) or 0
    ranking = session.execute(
        select(
            Produto.id,
            Produto.nome,
            func.sum(ItemPedido.quantidade),
            func.sum(ItemPedido.quantidade * ItemPedido.preco_unitario),
        )
        .join(ItemPedido, ItemPedido.produto_id == Produto.id)
        .join(Pedido, Pedido.id == ItemPedido.pedido_id)
        .where(*pedidos)
        .group_by(Produto.id, Produto.nome)
        .order_by(
            func.sum(ItemPedido.quantidade).desc(),
            func.sum(ItemPedido.quantidade * ItemPedido.preco_unitario).desc(),
        )
        .limit(8)
    ).all()
    return Decimal(faturamento), int(total_pedidos), ranking
