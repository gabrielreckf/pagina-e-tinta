from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.core.security import admin_atual
from app.models.usuario import Usuario
from app.schemas.categoria import (
    CategoriaAdminResposta,
    CategoriaAtualizarEntrada,
    CategoriaCriarEntrada,
    CategoriaResposta,
)
from app.services import categoria_service

router = APIRouter(prefix="/categorias", tags=["categorias"])


@router.get(
    "",
    response_model=list[CategoriaResposta],
    summary="Listar categorias ativas",
)
def listar_categorias(
    session: Session = Depends(get_session),
) -> list[CategoriaResposta]:
    categorias = categoria_service.listar_ativas(session)
    return [CategoriaResposta.model_validate(c) for c in categorias]


@router.get(
    "/todas",
    response_model=list[CategoriaAdminResposta],
    summary="Listar todas as categorias (admin)",
)
def listar_todas_categorias(
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> list[CategoriaAdminResposta]:
    linhas = categoria_service.listar_todas_com_contagem(session)
    return [
        CategoriaAdminResposta(
            id=linha["categoria"].id,
            nome=linha["categoria"].nome,
            ativo=linha["categoria"].ativo,
            total_livros=linha["total_livros"],
            livros_ativos=linha["livros_ativos"],
        )
        for linha in linhas
    ]


@router.post(
    "",
    response_model=CategoriaResposta,
    status_code=status.HTTP_201_CREATED,
    summary="Criar categoria",
)
def criar_categoria(
    dados: CategoriaCriarEntrada,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> CategoriaResposta:
    categoria = categoria_service.criar(session, nome=dados.nome)
    return CategoriaResposta.model_validate(categoria)


@router.put(
    "/{categoria_id}",
    response_model=CategoriaResposta,
    summary="Atualizar categoria",
)
def atualizar_categoria(
    categoria_id: int,
    dados: CategoriaAtualizarEntrada,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> CategoriaResposta:
    categoria = categoria_service.atualizar(
        session,
        categoria_id,
        nome=dados.nome,
        ativo=dados.ativo,
    )
    return CategoriaResposta.model_validate(categoria)


@router.delete(
    "/{categoria_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Desativar categoria",
)
def desativar_categoria(
    categoria_id: int,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> Response:
    categoria_service.desativar(session, categoria_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)