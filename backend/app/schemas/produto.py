from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


class CategoriaNoProduto(BaseModel):
    id: int
    nome: str

    model_config = ConfigDict(from_attributes=True)


class ProdutoResposta(BaseModel):
    id: int
    nome: str
    descricao: str
    preco: Decimal
    estoque: int
    imagem_url: str | None
    ativo: bool
    categoria_id: int
    categoria: CategoriaNoProduto
    media_nota: float | None = None
    total_avaliacoes: int = 0

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("preco")
    @classmethod
    def serializar_preco(cls, valor: Decimal) -> str:
        return f"{valor.quantize(Decimal('0.01')):.2f}"


class CapaResposta(BaseModel):
    imagem_url: str


class ProdutoListaResposta(BaseModel):
    itens: list[ProdutoResposta]
    total: int
    pagina: int
    por_pagina: int


def _normalizar_imagem_url(valor: str | None) -> str | None:
    if valor is None:
        return None
    texto = valor.strip()
    if not texto:
        return None
    if not (texto.startswith("http://") or texto.startswith("https://")):
        raise ValueError("URL de imagem inválida.")
    if len(texto) > 500:
        raise ValueError("URL de imagem inválida.")
    return texto


class ProdutoCriarEntrada(BaseModel):
    nome: str = Field(examples=["Dom Casmurro"])
    descricao: str = Field(examples=["Romance clássico de Machado de Assis."])
    preco: Decimal = Field(examples=["39.90"])
    estoque: int = Field(examples=[10], ge=0)
    imagem_url: str | None = Field(default=None, examples=["https://example.com/capa.jpg"])
    ativo: bool = Field(default=True, examples=[True])
    categoria_id: int = Field(examples=[1])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={
            "examples": [
                {
                    "nome": "Dom Casmurro",
                    "descricao": "Romance clássico de Machado de Assis.",
                    "preco": "39.90",
                    "estoque": 10,
                    "imagem_url": None,
                    "ativo": True,
                    "categoria_id": 1,
                }
            ]
        },
    )

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, valor: str) -> str:
        nome = valor.strip()
        if len(nome) < 1 or len(nome) > 160:
            raise ValueError("Nome inválido.")
        return nome

    @field_validator("descricao")
    @classmethod
    def validar_descricao(cls, valor: str) -> str:
        descricao = valor.strip()
        if not descricao:
            raise ValueError("Descrição inválida.")
        return descricao

    @field_validator("preco")
    @classmethod
    def validar_preco(cls, valor: Decimal) -> Decimal:
        if valor <= 0:
            raise ValueError("Preço inválido.")
        return valor.quantize(Decimal("0.01"))

    @field_validator("imagem_url")
    @classmethod
    def validar_imagem_url(cls, valor: str | None) -> str | None:
        return _normalizar_imagem_url(valor)


class ProdutoAtualizarEntrada(BaseModel):
    nome: str = Field(examples=["Dom Casmurro"])
    descricao: str = Field(examples=["Romance clássico de Machado de Assis."])
    preco: Decimal = Field(examples=["39.90"])
    estoque: int = Field(examples=[10], ge=0)
    imagem_url: str | None = Field(default=None, examples=["https://example.com/capa.jpg"])
    ativo: bool = Field(examples=[True])
    categoria_id: int = Field(examples=[1])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={
            "examples": [
                {
                    "nome": "Dom Casmurro",
                    "descricao": "Romance clássico de Machado de Assis.",
                    "preco": "39.90",
                    "estoque": 10,
                    "imagem_url": None,
                    "ativo": True,
                    "categoria_id": 1,
                }
            ]
        },
    )

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, valor: str) -> str:
        nome = valor.strip()
        if len(nome) < 1 or len(nome) > 160:
            raise ValueError("Nome inválido.")
        return nome

    @field_validator("descricao")
    @classmethod
    def validar_descricao(cls, valor: str) -> str:
        descricao = valor.strip()
        if not descricao:
            raise ValueError("Descrição inválida.")
        return descricao

    @field_validator("preco")
    @classmethod
    def validar_preco(cls, valor: Decimal) -> Decimal:
        if valor <= 0:
            raise ValueError("Preço inválido.")
        return valor.quantize(Decimal("0.01"))

    @field_validator("imagem_url")
    @classmethod
    def validar_imagem_url(cls, valor: str | None) -> str | None:
        return _normalizar_imagem_url(valor)