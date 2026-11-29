from typing import Annotated

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, field_validator

PAPEL_CLIENTE = "cliente"
PAPEL_ADMIN = "admin"


def normalizar_nome(valor: str) -> str:
    nome = valor.strip()
    if len(nome) < 1 or len(nome) > 120:
        raise ValueError("Nome inválido.")
    return nome


NomeTipo = Annotated[str, BeforeValidator(normalizar_nome)]


class UsuarioResposta(BaseModel):
    id: int
    nome: str
    email: str
    papel: str

    model_config = ConfigDict(from_attributes=True)


class AtualizarPerfilEntrada(BaseModel):
    nome: NomeTipo = Field(
        examples=["Maria Silva"],
        description="Nome exibido na loja.",
    )
    senha_atual: str | None = Field(
        default=None,
        examples=["senhaAtual123"],
        description="Obrigatória ao definir senha nova.",
    )
    senha_nova: str | None = Field(
        default=None,
        examples=["novaSenha456"],
        description="Mínimo de 8 caracteres. Vazio mantém a senha atual.",
    )

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={
            "examples": [
                {
                    "nome": "Maria Silva",
                    "senha_atual": "senhaAtual123",
                    "senha_nova": "novaSenha456",
                }
            ]
        },
    )

    @field_validator("senha_nova")
    @classmethod
    def validar_senha_nova(cls, valor: str | None) -> str | None:
        if valor is None:
            return None
        senha = valor.strip()
        if not senha:
            return None
        if len(senha) < 8 or len(senha) > 72:
            raise ValueError("Senha nova inválida.")
        return senha