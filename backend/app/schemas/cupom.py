from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


def _percentual(valor: Decimal) -> Decimal:
    quantizado = valor.quantize(Decimal("0.01"))
    if quantizado <= 0 or quantizado > 100:
        raise ValueError("Percentual inválido.")
    return quantizado


class CupomCriarEntrada(BaseModel):
    codigo: str = Field(examples=["TINTA10"])
    percentual: Decimal = Field(examples=["10.00"])
    valido_de: datetime
    valido_ate: datetime
    limite_uso: int = Field(examples=[5], gt=0)

    model_config = ConfigDict(extra="ignore")

    @field_validator("percentual")
    @classmethod
    def validar_percentual(cls, valor: Decimal) -> Decimal:
        return _percentual(valor)

    @field_validator("valido_ate")
    @classmethod
    def validar_periodo(cls, valor: datetime, info) -> datetime:
        inicio = info.data.get("valido_de")
        if inicio is not None and valor <= inicio:
            raise ValueError("A validade final precisa ser depois do início.")
        return valor


class CupomAtualizarEntrada(BaseModel):
    percentual: Decimal = Field(examples=["10.00"])
    valido_de: datetime
    valido_ate: datetime
    limite_uso: int = Field(examples=[5], gt=0)
    ativo: bool = Field(examples=[True])

    model_config = ConfigDict(extra="ignore")

    @field_validator("percentual")
    @classmethod
    def validar_percentual(cls, valor: Decimal) -> Decimal:
        return _percentual(valor)

    @field_validator("valido_ate")
    @classmethod
    def validar_periodo(cls, valor: datetime, info) -> datetime:
        inicio = info.data.get("valido_de")
        if inicio is not None and valor <= inicio:
            raise ValueError("A validade final precisa ser depois do início.")
        return valor


class CupomResposta(BaseModel):
    id: int
    codigo: str
    percentual: Decimal
    valido_de: datetime
    valido_ate: datetime
    limite_uso: int
    usos: int
    ativo: bool

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("percentual")
    @classmethod
    def serializar_percentual(cls, valor: Decimal) -> str:
        return f"{valor.quantize(Decimal('0.01')):.2f}"


class CupomConsultaResposta(BaseModel):
    codigo: str
    percentual: Decimal
    valor_itens: Decimal
    valor_desconto: Decimal
    valor_total: Decimal

    @field_serializer("percentual", "valor_itens", "valor_desconto", "valor_total")
    @classmethod
    def serializar(cls, valor: Decimal) -> str:
        return f"{valor.quantize(Decimal('0.01')):.2f}"
