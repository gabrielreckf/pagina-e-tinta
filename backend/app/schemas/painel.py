from datetime import date
from decimal import Decimal

from pydantic import BaseModel, field_serializer


def _dinheiro(valor: Decimal) -> str:
    return f"{valor.quantize(Decimal('0.01')):.2f}"


class ProdutoMaisVendido(BaseModel):
    produto_id: int
    nome: str
    quantidade: int
    valor: Decimal

    @field_serializer("valor")
    @classmethod
    def serializar_valor(cls, valor: Decimal) -> str:
        return _dinheiro(valor)


class PainelResposta(BaseModel):
    de: date
    ate: date
    faturamento: Decimal
    total_pedidos: int
    mais_vendidos: list[ProdutoMaisVendido]

    @field_serializer("faturamento")
    @classmethod
    def serializar_faturamento(cls, valor: Decimal) -> str:
        return _dinheiro(valor)
