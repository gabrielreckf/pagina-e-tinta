from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ErroAPI
from app.core.security import hash_senha, verificar_senha
from app.models.usuario import Usuario
from app.schemas.usuario import PAPEL_CLIENTE

MENSAGEM_CREDENCIAIS = "E-mail ou senha inválidos."


def registrar(
    session: Session,
    *,
    nome: str,
    email: str,
    senha: str,
) -> Usuario:
    existente = session.scalar(select(Usuario).where(Usuario.email == email))
    if existente is not None:
        raise ErroAPI(409, "CONFLITO", "E-mail já cadastrado.")
    usuario = Usuario(
        nome=nome,
        email=email,
        senha_hash=hash_senha(senha),
        papel=PAPEL_CLIENTE,
    )
    session.add(usuario)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise ErroAPI(409, "CONFLITO", "E-mail já cadastrado.") from None
    session.refresh(usuario)
    return usuario


def login(session: Session, *, email: str, senha: str) -> Usuario:
    usuario = session.scalar(select(Usuario).where(Usuario.email == email))
    if usuario is None or not verificar_senha(senha, usuario.senha_hash):
        raise ErroAPI(401, "NAO_AUTENTICADO", MENSAGEM_CREDENCIAIS)
    return usuario