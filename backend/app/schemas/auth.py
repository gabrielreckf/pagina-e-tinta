from typing import Annotated

from email_validator import EmailNotValidError, validate_email
from pydantic import BaseModel, BeforeValidator, ConfigDict, Field

from app.schemas.usuario import NomeTipo, UsuarioResposta


def _aceita_dominio_local(texto: str) -> bool:
    if texto.count("@") != 1 or any(caractere.isspace() for caractere in texto):
        return False
    local, dominio = texto.split("@")
    return bool(local) and dominio.endswith(".local") and "." in dominio


def normalizar_email(valor: str) -> str:
    texto = valor.strip().lower()
    try:
        resultado = validate_email(
            texto,
            check_deliverability=False,
            test_environment=True,
        )
    except EmailNotValidError as erro:
        # O admin do seed usa .local. Essa biblioteca recusa esse dominio.
        if _aceita_dominio_local(texto):
            return texto
        raise ValueError("email") from erro
    return resultado.normalized.lower()


EmailTipo = Annotated[str, BeforeValidator(normalizar_email)]
SenhaTipo = Annotated[str, Field(min_length=8, max_length=72)]


class RegistroEntrada(BaseModel):
    nome: NomeTipo = Field(examples=["João Souza"])
    email: EmailTipo = Field(examples=["joao@example.com"])
    senha: SenhaTipo = Field(examples=["senhaSegura8"])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={
            "examples": [
                {
                    "nome": "João Souza",
                    "email": "joao@example.com",
                    "senha": "senhaSegura8",
                }
            ]
        },
    )


class LoginEntrada(BaseModel):
    email: EmailTipo = Field(examples=["joao@example.com"])
    senha: str = Field(examples=["senhaSegura8"])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={
            "examples": [
                {"email": "joao@example.com", "senha": "senhaSegura8"}
            ]
        },
    )


class LoginResposta(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioResposta