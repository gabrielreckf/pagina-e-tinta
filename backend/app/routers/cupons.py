from decimal import Decimal

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.core.errors import ErroAPI
from app.core.security import admin_atual
from app.models.produto import Produto
from app.models.usuario import Usuario
from app.schemas.cupom import (
    CupomAtualizarEntrada,
    CupomConsultaResposta,
    CupomCriarEntrada,
    CupomResposta,
)
from app.schemas.pedido import PedidoCriarEntrada
from app.services import cupom_service

router = APIRouter(prefix="/cupons", tags=["cupons"])


def _subtotal_publico(session: Session, itens: list[tuple[int, int]]) -> Decimal:
    if not itens:
        raise ErroAPI(422, "CARRINHO_VAZIO", "O carrinho está vazio.")
    agregado: dict[int, int] = {}
    for produto_id, quantidade in itens:
        agregado[produto_id] = agregado.get(produto_id, 0) + quantidade
    subtotal = Decimal("0.00")
    for produto_id, quantidade in agregado.items():
        produto = session.scalar(select(Produto).where(Produto.id == produto_id))
        if produto is None or not produto.ativo:
            raise ErroAPI(404, "NAO_ENCONTRADO", "Produto indisponível.")
        subtotal += produto.preco.quantize(Decimal("0.01")) * quantidade
    return subtotal.quantize(Decimal("0.01"))


@router.post(
    "/consultar",
    response_model=CupomConsultaResposta,
    summary="Simular cupom sem consumir uso",
)
def consultar_cupom(
    dados: PedidoCriarEntrada,
    session: Session = Depends(get_session),
) -> CupomConsultaResposta:
    if not dados.cupom_codigo or not dados.cupom_codigo.strip():
        raise ErroAPI(422, "DADOS_INVALIDOS", "Informe o código do cupom.")
    pares = [(item.produto_id, item.quantidade) for item in dados.itens]
    subtotal = _subtotal_publico(session, pares)
    cupom = cupom_service.buscar_para_consulta(session, dados.cupom_codigo)
    desconto = cupom_service.calcular_desconto(subtotal, cupom.percentual)
    return CupomConsultaResposta(
        codigo=cupom.codigo,
        percentual=cupom.percentual,
        valor_itens=subtotal,
        valor_desconto=desconto,
        valor_total=(subtotal - desconto).quantize(Decimal("0.01")),
    )


@router.get(
    "",
    response_model=list[CupomResposta],
    summary="Listar cupons (admin)",
)
def listar_cupons(
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> list[CupomResposta]:
    return [CupomResposta.model_validate(c) for c in cupom_service.listar(session)]


@router.post(
    "",
    response_model=CupomResposta,
    status_code=status.HTTP_201_CREATED,
    summary="Criar cupom",
)
def criar_cupom(
    dados: CupomCriarEntrada,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> CupomResposta:
    cupom = cupom_service.criar(
        session,
        codigo=dados.codigo,
        percentual=dados.percentual,
        valido_de=dados.valido_de,
        valido_ate=dados.valido_ate,
        limite_uso=dados.limite_uso,
    )
    return CupomResposta.model_validate(cupom)


@router.put(
    "/{cupom_id}",
    response_model=CupomResposta,
    summary="Atualizar cupom",
)
def atualizar_cupom(
    cupom_id: int,
    dados: CupomAtualizarEntrada,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> CupomResposta:
    cupom = cupom_service.atualizar(
        session,
        cupom_id,
        percentual=dados.percentual,
        valido_de=dados.valido_de,
        valido_ate=dados.valido_ate,
        limite_uso=dados.limite_uso,
        ativo=dados.ativo,
    )
    return CupomResposta.model_validate(cupom)


@router.delete(
    "/{cupom_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Desativar cupom",
)
def desativar_cupom(
    cupom_id: int,
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> Response:
    cupom_service.desativar(session, cupom_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
