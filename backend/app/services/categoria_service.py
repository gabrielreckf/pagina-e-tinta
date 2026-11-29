from sqlalchemy import case, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ErroAPI
from app.models.categoria import Categoria
from app.models.produto import Produto

def _conflito_nome() -> ErroAPI:
    return ErroAPI(409, "CONFLITO", "Nome de categoria já existe.")


def listar_ativas(session: Session) -> list[Categoria]:
    stmt = (
        select(Categoria)
        .where(Categoria.ativo.is_(True))
        .order_by(Categoria.nome)
    )
    return list(session.scalars(stmt).all())


def listar_todas(session: Session) -> list[Categoria]:
    stmt = select(Categoria).order_by(Categoria.nome)
    return list(session.scalars(stmt).all())


def listar_todas_com_contagem(session: Session) -> list[dict]:
    stmt = (
        select(
            Categoria,
            func.count(Produto.id).label("total_livros"),
            func.coalesce(
                func.sum(case((Produto.ativo.is_(True), 1), else_=0)),
                0,
            ).label("livros_ativos"),
        )
        .outerjoin(Produto, Produto.categoria_id == Categoria.id)
        .group_by(Categoria.id)
        .order_by(Categoria.nome)
    )
    linhas = session.execute(stmt).all()
    resultado = []
    for categoria, total_livros, livros_ativos in linhas:
        resultado.append(
            {
                "categoria": categoria,
                "total_livros": int(total_livros or 0),
                "livros_ativos": int(livros_ativos or 0),
            }
        )
    return resultado


def criar(session: Session, *, nome: str) -> Categoria:
    categoria = Categoria(nome=nome, ativo=True)
    session.add(categoria)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise _conflito_nome() from None
    except Exception:
        session.rollback()
        raise
    session.refresh(categoria)
    return categoria


def atualizar(
    session: Session,
    categoria_id: int,
    *,
    nome: str,
    ativo: bool,
) -> Categoria:
    categoria = session.get(Categoria, categoria_id)
    if categoria is None:
        raise ErroAPI(404, "NAO_ENCONTRADO", "Categoria não encontrada.")
    categoria.nome = nome
    categoria.ativo = ativo
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise _conflito_nome() from None
    except Exception:
        session.rollback()
        raise
    session.refresh(categoria)
    return categoria


def desativar(session: Session, categoria_id: int) -> None:
    categoria = session.get(Categoria, categoria_id)
    if categoria is None:
        raise ErroAPI(404, "NAO_ENCONTRADO", "Categoria não encontrada.")
    categoria.ativo = False
    try:
        session.commit()
    except Exception:
        session.rollback()
        raise