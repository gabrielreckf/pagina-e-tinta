from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_serializer


STATUS_VALIDOS = frozenset({
    "aguardando_pagamento",
    "pago",
    "enviado",
    "entregue",
    "cancelado",
})


class ItemPedidoCriarEntrada(BaseModel):
    produto_id: int = Field(examples=[1])
    quantidade: int = Field(examples=[2], gt=0)


class PedidoCriarEntrada(BaseModel):
    itens: list[ItemPedidoCriarEntrada] = Field(
        examples=[[{"produto_id": 1, "quantidade": 2}]]
    )
    cupom_codigo: str | None = Field(default=None, examples=["TINTA10"])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={
            "examples": [{"itens": [{"produto_id": 1, "quantidade": 2}]}]
        },
    )


class PedidoStatusEntrada(BaseModel):
    status: str = Field(examples=["pago"])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={"examples": [{"status": "pago"}]},
    )


class ItemPedidoResposta(BaseModel):
    id: int
    produto_id: int
    nome: str
    quantidade: int
    preco_unitario: Decimal
    imagem_url: str | None = None
    categoria_nome: str | None = None

    @field_serializer("preco_unitario")
    @classmethod
    def serializar_preco(cls, valor: Decimal) -> str:
        return f"{valor.quantize(Decimal('0.01')):.2f}"


def _serializar_dinheiro(valor: Decimal) -> str:
    return f"{valor.quantize(Decimal('0.01')):.2f}"


class PedidoResposta(BaseModel):
    id: int
    status: str
    valor_total: Decimal
    valor_desconto: Decimal
    cupom_codigo: str | None
    criado_em: datetime
    itens: list[ItemPedidoResposta]

    @field_serializer("valor_total", "valor_desconto")
    @classmethod
    def serializar_total(cls, valor: Decimal) -> str:
        return _serializar_dinheiro(valor)


class UsuarioNoPedido(BaseModel):
    id: int
    nome: str
    email: str

    model_config = ConfigDict(from_attributes=True)


class PedidoAdminResposta(BaseModel):
    id: int
    status: str
    valor_total: Decimal
    valor_desconto: Decimal
    cupom_codigo: str | None
    criado_em: datetime
    usuario: UsuarioNoPedido
    itens: list[ItemPedidoResposta]

    @field_serializer("valor_total", "valor_desconto")
    @classmethod
    def serializar_total(cls, valor: Decimal) -> str:
        return _serializar_dinheiro(valor)


class PedidoListaResposta(BaseModel):
    itens: list[PedidoAdminResposta]
    total: int
    pagina: int
    por_pagina: int


def montar_item_resposta(item) -> ItemPedidoResposta:
    produto = item.produto
    categoria = getattr(produto, "categoria", None)
    return ItemPedidoResposta(
        id=item.id,
        produto_id=item.produto_id,
        nome=produto.nome,
        quantidade=item.quantidade,
        preco_unitario=item.preco_unitario,
        imagem_url=produto.imagem_url,
        categoria_nome=categoria.nome if categoria is not None else None,
    )


def _codigo_cupom(pedido) -> str | None:
    cupom = getattr(pedido, "cupom", None)
    if cupom is None:
        return None
    return cupom.codigo


def montar_pedido_resposta(pedido) -> PedidoResposta:
    return PedidoResposta(
        id=pedido.id,
        status=pedido.status,
        valor_total=pedido.valor_total,
        valor_desconto=pedido.valor_desconto,
        cupom_codigo=_codigo_cupom(pedido),
        criado_em=pedido.criado_em,
        itens=[montar_item_resposta(i) for i in pedido.itens],
    )


def montar_pedido_admin_resposta(pedido) -> PedidoAdminResposta:
    return PedidoAdminResposta(
        id=pedido.id,
        status=pedido.status,
        valor_total=pedido.valor_total,
        valor_desconto=pedido.valor_desconto,
        cupom_codigo=_codigo_cupom(pedido),
        criado_em=pedido.criado_em,
        usuario=UsuarioNoPedido.model_validate(pedido.usuario),
        itens=[montar_item_resposta(i) for i in pedido.itens],
    )