from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.core.security import admin_atual
from app.models.usuario import Usuario
from app.schemas.painel import PainelResposta, ProdutoMaisVendido
from app.services import painel_service

router = APIRouter(prefix="/painel", tags=["painel"])


@router.get(
    "",
    response_model=PainelResposta,
    summary="Indicadores do período (admin)",
)
def ver_painel(
    de: date | None = Query(default=None),
    ate: date | None = Query(default=None),
    _admin: Usuario = Depends(admin_atual),
    session: Session = Depends(get_session),
) -> PainelResposta:
    inicio_padrao, fim_padrao = painel_service.periodo_padrao()
    inicio = de or inicio_padrao
    fim = ate or fim_padrao
    faturamento, total_pedidos, ranking = painel_service.resumir(session, inicio, fim)
    return PainelResposta(
        de=inicio,
        ate=fim,
        faturamento=faturamento,
        total_pedidos=total_pedidos,
        mais_vendidos=[
            ProdutoMaisVendido(
                produto_id=produto_id,
                nome=nome,
                quantidade=int(quantidade),
                valor=valor,
            )
            for produto_id, nome, quantidade, valor in ranking
        ],
    )
