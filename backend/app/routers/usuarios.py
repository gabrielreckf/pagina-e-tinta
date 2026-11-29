from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.core.security import usuario_atual
from app.models.usuario import Usuario
from app.schemas.usuario import AtualizarPerfilEntrada, UsuarioResposta
from app.services import usuario_service

router = APIRouter(prefix="/usuarios", tags=["usuarios"])


@router.get(
    "/me",
    response_model=UsuarioResposta,
    summary="Ver perfil autenticado",
)
def ver_me(usuario: Usuario = Depends(usuario_atual)) -> UsuarioResposta:
    return UsuarioResposta.model_validate(usuario)


@router.put(
    "/me",
    response_model=UsuarioResposta,
    summary="Atualizar nome e senha",
)
def atualizar_me(
    dados: AtualizarPerfilEntrada,
    usuario: Usuario = Depends(usuario_atual),
    session: Session = Depends(get_session),
) -> UsuarioResposta:
    atualizado = usuario_service.atualizar_perfil(
        session,
        usuario,
        nome=dados.nome,
        senha_atual=dados.senha_atual,
        senha_nova=dados.senha_nova,
    )
    return UsuarioResposta.model_validate(atualizado)