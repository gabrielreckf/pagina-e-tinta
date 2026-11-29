"""Categorias extras para conferir a tela de gestão. Uso: python scripts/seed_categorias_demo.py"""

from sqlalchemy import select
from sqlalchemy.orm import Session

import app.models  # noqa: F401
from app.core.database import SessionLocal
from app.models.categoria import Categoria

NOMES_DEMO: tuple[str, ...] = (
    "Biografia",
    "Poesia",
    "Romance",
    "Suspense",
    "Fantasia",
    "Ficção científica",
    "História",
    "Filosofia",
    "Autoajuda",
    "Negócios",
    "Arte e design",
    "Gastronomia",
    "Viagem",
    "Humor",
    "Young adult",
    "Graphic novel",
    "Clássicos",
    "Contemporânea",
    "Crônica",
    "Ensaio",
    "Teatro",
    "Mitologia",
    "Religião",
    "Espiritualidade",
    "Psicologia",
    "Educação",
    "Direito",
    "Medicina",
    "Natureza",
    "Esportes",
    "Música",
    "Cinema",
    "Fotografia",
    "Arquitetura",
    "Política",
    "Economia",
    "Linguística",
    "Literatura brasileira",
    "Literatura estrangeira",
    "Quadrinhos",
)


def inserir_extras(session: Session) -> int:
    criadas = 0
    for nome in NOMES_DEMO:
        existe = session.scalar(select(Categoria).where(Categoria.nome == nome))
        if existe is not None:
            continue
        session.add(Categoria(nome=nome, ativo=True))
        criadas += 1
    return criadas


def main() -> None:
    session = SessionLocal()
    try:
        criadas = inserir_extras(session)
        session.commit()
        print(f"Categorias novas: {criadas}. Total esperado na lista admin: {3 + criadas} novas + as que já existiam.")
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    main()