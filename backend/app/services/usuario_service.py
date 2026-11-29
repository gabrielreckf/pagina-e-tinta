from sqlalchemy.orm import Session

from app.core.errors import ErroAPI
from app.core.security import hash_senha, verificar_senha
from app.models.usuario import Usuario


def atualizar_perfil(
    session: Session,
    usuario: Usuario,
    *,
    nome: str,
    senha_atual: str | None,
    senha_nova: str | None,
) -> Usuario:
    atual = session.get(Usuario, usuario.id)
    if atual is None:
        raise ErroAPI(401, "NAO_AUTENTICADO", "Faça login para continuar.")
    if senha_nova is not None:
        if not senha_atual or not verificar_senha(senha_atual, atual.senha_hash):
            raise ErroAPI(422, "DADOS_INVALIDOS", "Senha atual inválida.")
        atual.senha_hash = hash_senha(senha_nova)
    atual.nome = nome
    try:
        session.commit()
    except Exception:
        session.rollback()
        raise
    session.refresh(atual)
    return atual