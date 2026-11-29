from fastapi import APIRouter, Depends, File, Query, Request, Response, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.core.errors import ErroAPI
from app.core.paginacao import validar_paginacao
from app.core.security import admin_atual, usuario_atual, usuario_opcional
from app.models.usuario import Usuario
from app.schemas.avaliacao import (
    AvaliacaoCriarEntrada,
    AvaliacaoResposta,
    ProdutoDetalheResposta,
    montar_avaliacao,
)
from app.schemas.produto import (
    CapaResposta,
    ProdutoAtualizarEntrada,
    ProdutoCriarEntrada,
    ProdutoListaResposta,
    ProdutoResposta,
)
from app.services import avaliacao_service, produto_service
from app.services.capa_service import salvar_capa

router = APIRouter(prefix="/produtos", tags=["produtos"])


def _validar_ordenacao(ordenacao: str) -> str:
    opcoes = {
        "nome",
        "preco_asc",
        "preco_desc",
        "estoque_asc",
        "estoque_desc",
        "categoria_asc",
        "categoria_desc",
        "status_asc",
        "status_desc",
        "recentes",
    }
    if ordenacao not in opcoes:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Ordenação inválida.")
    return ordenacao


def _preparar_busca(busca: str | None) -> str | None:
    if busca is None:
        return None
    texto = busca.strip()
    return texto if texto else None


def _montar_lista(
    session: Session,
    *,
    somente_ativos: bool,
    busca: str | None,
    categoria: int | None,
    ordenacao: str,
    pagina: int,
    por_pagina: int,
) -> ProdutoListaResposta:
    validar_paginacao(pagina, por_pagina)
    ordenacao_valida = _validar_ordenacao(ordenacao)
    busca_filtrada = _preparar_busca(busca)
    itens, total = produto_service.listar(
        session,
        somente_ativos=somente_ativos,
        busca=busca_filtrada,
        categoria_id=categoria,
        ordenacao=ordenacao_valida,
        pagina=pagina,
        por_pagina=por_pagina,
    )
    avaliacao_service.anexar_resumo(session, itens)
    return ProdutoListaResposta(
        itens=[ProdutoResposta.model_validate(p) for p in itens],
        total=total,
        pagina=pagina,
        por_pagina=por_pagina,
    )


@router.get(
    "",
    response_model=ProdutoListaResposta,
    summary="Catálogo público de livros",
)
def listar_produtos(
    busca: str | None = Query(default=None),
    categoria: int | None = Query(default=None),
    ordenacao: str = Query(default="nome"),
    pagina: int = Query(default=1),
    por_pagina: int = Query(default=12),
    session: Session = Depends(get_session),
) -> ProdutoListaResposta:
    return _montar_lista(
        session,
        somente_ativos=True,
        busca=busca,
        categoria=categoria,
        ordenacao=ordenacao,
        pagina=pagina,
        por_pagina=por_pagina,
    )


@router.get(
    "/admin",
    response_model=ProdutoListaResposta,
    summary="Listar livros para admin",
)
def listar_produtos_admin(
    busca: str | None = Query(default=None),
    categoria: int | None = Query(default=None),
    ordenacao: str = Query(default="nome"),
    pagina: int = Query(default=1),
    por_pagina: int = Query(default=12),
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> ProdutoListaResposta:
    return _montar_lista(
        session,
        somente_ativos=False,
        busca=busca,
        categoria=categoria,
        ordenacao=ordenacao,
        pagina=pagina,
        por_pagina=por_pagina,
    )


@router.post(
    "/capas",
    response_model=CapaResposta,
    status_code=status.HTTP_201_CREATED,
    summary="Enviar arquivo de capa",
)
async def enviar_capa(
    request: Request,
    arquivo: UploadFile = File(...),
    _admin: Usuario = Depends(admin_atual),
) -> CapaResposta:
    imagem_url = await salvar_capa(arquivo, str(request.base_url))
    return CapaResposta(imagem_url=imagem_url)


@router.post(
    "",
    response_model=ProdutoResposta,
    status_code=status.HTTP_201_CREATED,
    summary="Cadastrar livro",
)
def criar_produto(
    dados: ProdutoCriarEntrada,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> ProdutoResposta:
    produto = produto_service.criar(
        session,
        nome=dados.nome,
        descricao=dados.descricao,
        preco=dados.preco,
        estoque=dados.estoque,
        imagem_url=dados.imagem_url,
        ativo=dados.ativo,
        categoria_id=dados.categoria_id,
    )
    avaliacao_service.anexar_resumo(session, [produto])
    return ProdutoResposta.model_validate(produto)


@router.put(
    "/{produto_id}",
    response_model=ProdutoResposta,
    summary="Atualizar livro",
)
def atualizar_produto(
    produto_id: int,
    dados: ProdutoAtualizarEntrada,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> ProdutoResposta:
    produto = produto_service.atualizar(
        session,
        produto_id,
        nome=dados.nome,
        descricao=dados.descricao,
        preco=dados.preco,
        estoque=dados.estoque,
        imagem_url=dados.imagem_url,
        ativo=dados.ativo,
        categoria_id=dados.categoria_id,
    )
    avaliacao_service.anexar_resumo(session, [produto])
    return ProdutoResposta.model_validate(produto)


@router.delete(
    "/{produto_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Desativar livro",
)
def desativar_produto(
    produto_id: int,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> Response:
    produto_service.desativar(session, produto_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get(
    "/{produto_id}",
    response_model=ProdutoDetalheResposta,
    summary="Detalhe de um livro",
)
def ver_produto(
    produto_id: int,
    usuario: Usuario | None = Depends(usuario_opcional),
    session: Session = Depends(get_session),
) -> ProdutoDetalheResposta:
    produto = produto_service.obter_ativo(session, produto_id)
    avaliacao_service.anexar_resumo(session, [produto])
    avaliacoes = avaliacao_service.listar(session, produto.id)
    ja = False
    pode = False
    if usuario is not None:
        ja = avaliacao_service.ja_avaliou(session, usuario.id, produto.id)
        pode = (not ja) and avaliacao_service.comprou_entregue(
            session, usuario.id, produto.id
        )
    base = ProdutoResposta.model_validate(produto)
    vizinhos = produto_service.relacionados(session, produto)
    juntos = produto_service.comprados_juntos(session, produto.id)
    avaliacao_service.anexar_resumo(session, vizinhos + juntos)
    return ProdutoDetalheResposta(
        **base.model_dump(),
        avaliacoes=[montar_avaliacao(item) for item in avaliacoes],
        pode_avaliar=pode,
        ja_avaliou=ja,
        relacionados=[ProdutoResposta.model_validate(item) for item in vizinhos],
        comprados_juntos=[ProdutoResposta.model_validate(item) for item in juntos],
    )


@router.post(
    "/{produto_id}/avaliacoes",
    response_model=AvaliacaoResposta,
    status_code=status.HTTP_201_CREATED,
    summary="Avaliar livro recebido",
)
def criar_avaliacao(
    produto_id: int,
    dados: AvaliacaoCriarEntrada,
    usuario: Usuario = Depends(usuario_atual),
    session: Session = Depends(get_session),
) -> AvaliacaoResposta:
    produto_service.obter_ativo(session, produto_id)
    avaliacao = avaliacao_service.criar(
        session,
        usuario_id=usuario.id,
        produto_id=produto_id,
        nota=dados.nota,
        comentario=dados.comentario,
    )
    avaliacao.usuario = usuario
    return montar_avaliacao(avaliacao)