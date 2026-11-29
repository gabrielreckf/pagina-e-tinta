from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_session
from app.core.errors import ErroAPI
from app.models.usuario import Usuario

bearer = HTTPBearer(auto_error=False)
MENSAGEM_LOGIN = "Faça login para continuar."


def hash_senha(senha: str) -> str:
    return bcrypt.hashpw(senha.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verificar_senha(senha: str, senha_hash: str) -> bool:
    return bcrypt.checkpw(senha.encode("utf-8"), senha_hash.encode("utf-8"))


def criar_token(usuario_id: int, papel: str) -> str:
    expira = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes)
    payload = {"sub": str(usuario_id), "papel": papel, "exp": expira}
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def usuario_opcional(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    session: Session = Depends(get_session),
) -> Usuario | None:
    if credentials is None or credentials.scheme.lower() != "bearer":
        return None
    try:
        payload = jwt.decode(credentials.credentials, settings.jwt_secret, algorithms=["HS256"])
        usuario_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, TypeError, ValueError):
        return None
    return session.get(Usuario, usuario_id)


def usuario_atual(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    session: Session = Depends(get_session),
) -> Usuario:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise ErroAPI(401, "NAO_AUTENTICADO", MENSAGEM_LOGIN)
    try:
        payload = jwt.decode(credentials.credentials, settings.jwt_secret, algorithms=["HS256"])
        usuario_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, TypeError, ValueError):
        raise ErroAPI(401, "NAO_AUTENTICADO", MENSAGEM_LOGIN) from None
    usuario = session.get(Usuario, usuario_id)
    if usuario is None:
        raise ErroAPI(401, "NAO_AUTENTICADO", MENSAGEM_LOGIN)
    return usuario


def exige_admin(usuario: Usuario) -> Usuario:
    if usuario.papel != "admin":
        raise ErroAPI(403, "SEM_PERMISSAO", "Sem permissão para esta ação.")
    return usuario


def admin_atual(usuario: Usuario = Depends(usuario_atual)) -> Usuario:
    return exige_admin(usuario)
