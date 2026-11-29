from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.core.errors import ErroAPI
from app.core.paginacao import validar_paginacao
from app.core.security import admin_atual, usuario_atual
from app.models.usuario import Usuario
from app.schemas.pedido import (
    STATUS_VALIDOS,
    PedidoAdminResposta,
    PedidoCriarEntrada,
    PedidoListaResposta,
    PedidoResposta,
    PedidoStatusEntrada,
    montar_pedido_admin_resposta,
    montar_pedido_resposta,
)
from app.services import pedido_service

router = APIRouter(prefix="/pedidos", tags=["pedidos"])


def _validar_status_filtro(status: str | None) -> str | None:
    if status is None:
        return None
    texto = status.strip()
    if not texto:
        return None
    if texto not in STATUS_VALIDOS:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Dados inválidos.")
    return texto


@router.post(
    "",
    response_model=PedidoResposta,
    status_code=status.HTTP_201_CREATED,
    summary="Fechar pedido",
)
def criar_pedido(
    dados: PedidoCriarEntrada,
    usuario: Usuario = Depends(usuario_atual),
    session: Session = Depends(get_session),
) -> PedidoResposta:
    pares = [(item.produto_id, item.quantidade) for item in dados.itens]
    pedido = pedido_service.fechar(session, usuario, pares, dados.cupom_codigo)
    return montar_pedido_resposta(pedido)


@router.get(
    "/meus",
    response_model=list[PedidoResposta],
    summary="Meus pedidos",
)
def meus_pedidos(
    usuario: Usuario = Depends(usuario_atual),
    session: Session = Depends(get_session),
) -> list[PedidoResposta]:
    pedidos = pedido_service.listar_meus(session, usuario.id)
    return [montar_pedido_resposta(p) for p in pedidos]


@router.get(
    "",
    response_model=PedidoListaResposta,
    summary="Listar pedidos (admin)",
)
def listar_pedidos_admin(
    status: str | None = Query(default=None),
    busca: str | None = Query(default=None),
    pagina: int = Query(default=1),
    por_pagina: int = Query(default=20),
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> PedidoListaResposta:
    validar_paginacao(pagina, por_pagina)
    status_filtrado = _validar_status_filtro(status)
    texto_busca = (busca or "").strip().lstrip("#")
    itens, total = pedido_service.listar_admin(
        session,
        status=status_filtrado,
        busca=texto_busca or None,
        pagina=pagina,
        por_pagina=por_pagina,
    )
    return PedidoListaResposta(
        itens=[montar_pedido_admin_resposta(p) for p in itens],
        total=total,
        pagina=pagina,
        por_pagina=por_pagina,
    )


@router.patch(
    "/{pedido_id}/status",
    response_model=PedidoAdminResposta,
    summary="Alterar status do pedido",
)
def atualizar_status_pedido(
    pedido_id: int,
    dados: PedidoStatusEntrada,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> PedidoAdminResposta:
    if dados.status not in STATUS_VALIDOS:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Dados inválidos.")
    pedido = pedido_service.alterar_status(session, pedido_id, dados.status)
    return montar_pedido_admin_resposta(pedido)