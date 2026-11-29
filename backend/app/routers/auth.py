from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.core.security import criar_token
from app.schemas.auth import LoginEntrada, LoginResposta, RegistroEntrada
from app.schemas.usuario import UsuarioResposta
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/registro",
    response_model=UsuarioResposta,
    status_code=status.HTTP_201_CREATED,
    summary="Cadastrar cliente",
)
def registro(
    dados: RegistroEntrada,
    session: Session = Depends(get_session),
) -> UsuarioResposta:
    usuario = auth_service.registrar(
        session,
        nome=dados.nome,
        email=dados.email,
        senha=dados.senha,
    )
    return UsuarioResposta.model_validate(usuario)


@router.post(
    "/login",
    response_model=LoginResposta,
    summary="Entrar com e-mail e senha",
)
def login(
    dados: LoginEntrada,
    session: Session = Depends(get_session),
) -> LoginResposta:
    usuario = auth_service.login(session, email=dados.email, senha=dados.senha)
    token = criar_token(usuario.id, usuario.papel)
    return LoginResposta(
        access_token=token,
        token_type="bearer",
        usuario=UsuarioResposta.model_validate(usuario),
    )