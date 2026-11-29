import re
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ErroAPI
from app.models.cupom import Cupom

_CODIGO = re.compile(r"[A-Z0-9]{3,30}")


def normalizar_codigo(codigo: str) -> str:
    texto = codigo.strip().upper()
    if not _CODIGO.fullmatch(texto):
        raise ErroAPI(422, "DADOS_INVALIDOS", "Código de cupom inválido.")
    return texto


def calcular_desconto(subtotal: Decimal, percentual: Decimal) -> Decimal:
    desconto = (subtotal * percentual / Decimal("100")).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP,
    )
    if desconto <= 0 or desconto >= subtotal:
        raise ErroAPI(422, "CUPOM_INVALIDO", "O desconto não pode zerar o pedido.")
    return desconto


def _exigir_vigente(cupom: Cupom, agora: datetime) -> None:
    if not cupom.ativo:
        raise ErroAPI(422, "CUPOM_INVALIDO", "Cupom inválido.")
    if agora < cupom.valido_de or agora > cupom.valido_ate:
        raise ErroAPI(422, "CUPOM_INVALIDO", "Cupom fora da validade.")
    if cupom.usos >= cupom.limite_uso:
        raise ErroAPI(409, "CUPOM_ESGOTADO", "Cupom esgotado.")


def buscar_para_consulta(session: Session, codigo: str) -> Cupom:
    normalizado = normalizar_codigo(codigo)
    cupom = session.scalar(select(Cupom).where(Cupom.codigo == normalizado))
    if cupom is None:
        raise ErroAPI(422, "CUPOM_INVALIDO", "Cupom inválido.")
    _exigir_vigente(cupom, datetime.now(timezone.utc))
    return cupom


def reservar(session: Session, codigo: str, subtotal: Decimal) -> tuple[Cupom, Decimal]:
    normalizado = normalizar_codigo(codigo)
    cupom = session.scalar(
        select(Cupom).where(Cupom.codigo == normalizado).with_for_update()
    )
    if cupom is None:
        raise ErroAPI(422, "CUPOM_INVALIDO", "Cupom inválido.")
    _exigir_vigente(cupom, datetime.now(timezone.utc))
    desconto = calcular_desconto(subtotal, cupom.percentual)
    cupom.usos += 1
    return cupom, desconto


def devolver_uso(session: Session, cupom_id: int) -> None:
    cupom = session.scalar(select(Cupom).where(Cupom.id == cupom_id).with_for_update())
    if cupom is not None and cupom.usos > 0:
        cupom.usos -= 1


def listar(session: Session) -> list[Cupom]:
    stmt = select(Cupom).order_by(Cupom.codigo)
    return list(session.scalars(stmt).all())


def _com_fuso(valor: datetime) -> datetime:
    if valor.tzinfo is None:
        return valor.replace(tzinfo=timezone.utc)
    return valor


def criar(
    session: Session,
    *,
    codigo: str,
    percentual: Decimal,
    valido_de: datetime,
    valido_ate: datetime,
    limite_uso: int,
) -> Cupom:
    cupom = Cupom(
        codigo=normalizar_codigo(codigo),
        percentual=percentual,
        valido_de=_com_fuso(valido_de),
        valido_ate=_com_fuso(valido_ate),
        limite_uso=limite_uso,
        usos=0,
        ativo=True,
    )
    session.add(cupom)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise ErroAPI(409, "CONFLITO", "Código de cupom já existe.") from None
    except Exception:
        session.rollback()
        raise
    session.refresh(cupom)
    return cupom


def atualizar(
    session: Session,
    cupom_id: int,
    *,
    percentual: Decimal,
    valido_de: datetime,
    valido_ate: datetime,
    limite_uso: int,
    ativo: bool,
) -> Cupom:
    cupom = session.get(Cupom, cupom_id)
    if cupom is None:
        raise ErroAPI(404, "NAO_ENCONTRADO", "Cupom não encontrado.")
    if limite_uso < cupom.usos:
        raise ErroAPI(422, "DADOS_INVALIDOS", "O limite não pode ser menor que os usos.")
    cupom.percentual = percentual
    cupom.valido_de = _com_fuso(valido_de)
    cupom.valido_ate = _com_fuso(valido_ate)
    cupom.limite_uso = limite_uso
    cupom.ativo = ativo
    try:
        session.commit()
    except Exception:
        session.rollback()
        raise
    session.refresh(cupom)
    return cupom


def desativar(session: Session, cupom_id: int) -> None:
    cupom = session.get(Cupom, cupom_id)
    if cupom is None:
        raise ErroAPI(404, "NAO_ENCONTRADO", "Cupom não encontrado.")
    cupom.ativo = False
    try:
        session.commit()
    except Exception:
        session.rollback()
        raise
