from pydantic import BaseModel, ConfigDict, Field, field_validator


class CategoriaResposta(BaseModel):
    id: int
    nome: str
    ativo: bool

    model_config = ConfigDict(from_attributes=True)


class CategoriaAdminResposta(CategoriaResposta):
    total_livros: int
    livros_ativos: int


class CategoriaCriarEntrada(BaseModel):
    nome: str = Field(examples=["Biografia"])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={"examples": [{"nome": "Biografia"}]},
    )

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, valor: str) -> str:
        nome = valor.strip()
        if not nome:
            raise ValueError("Nome inválido.")
        if len(nome) > 80:
            raise ValueError("Nome inválido.")
        return nome


class CategoriaAtualizarEntrada(BaseModel):
    nome: str = Field(examples=["Biografia"])
    ativo: bool = Field(examples=[True])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={"examples": [{"nome": "Biografia", "ativo": True}]},
    )

    @field_validator("nome")
    @classmethod
    def validar_nome(cls, valor: str) -> str:
        nome = valor.strip()
        if not nome:
            raise ValueError("Nome inválido.")
        if len(nome) > 80:
            raise ValueError("Nome inválido.")
        return nome