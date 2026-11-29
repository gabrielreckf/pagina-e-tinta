from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

import app.models  # noqa: F401
from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_senha
from app.models.categoria import Categoria
from app.models.produto import Produto
from app.models.usuario import Usuario

LIVROS: tuple[tuple[str, str, str, str], ...] = (
    ("Ficção", "Dom Casmurro", "Romance sobre memória, ciúme e um narrador incerto.", "39.90"),
    ("Ficção", "O Cortiço", "História de um cortiço e de quem vive em volta dele.", "42.00"),
    ("Ficção", "Capitães da Areia", "Meninos de rua em Salvador e a vida que inventam juntos.", "45.00"),
    ("Ficção", "Vidas Secas", "Uma família de retirantes atravessa a seca em busca de trabalho.", "38.50"),
    ("Ficção", "A Hora da Estrela", "Macabéa chega ao Rio e conta a própria vida miúda.", "36.90"),
    ("Técnico", "Banco de Dados Relacional", "Tabelas, chaves e consultas para quem está começando.", "79.90"),
    ("Técnico", "HTTP e REST na prática", "Métodos, status e recursos explicados com exemplos curtos.", "69.90"),
    ("Técnico", "Python para APIs", "Como organizar uma API pequena em Python.", "74.50"),
    ("Técnico", "Modelagem com SQL", "Do requisito ao modelo, com entidades e relacionamentos.", "59.90"),
    ("Técnico", "Introdução a Algoritmos", "Passos, repetição e decisões para os primeiros programas.", "89.90"),
    ("Infantil", "O Pequeno Príncipe", "Um piloto encontra um príncipe vindo de outro planeta.", "34.90"),
    ("Infantil", "Reinações de Narizinho", "Narizinho e seus amigos inventam reinos no sítio.", "32.00"),
    ("Infantil", "Sítio do Picapau Amarelo", "Aventuras no sítio da Dona Benta e da Emília.", "41.90"),
    ("Infantil", "Fábulas Brasileiras", "Histórias curtas de bichos com moral no fim.", "29.90"),
    ("Infantil", "Menina Bonita do Laço de Fita", "Uma menina e um coelho conversam sobre beleza.", "27.90"),
)


def semear(session: Session) -> None:
    email = settings.seed_admin_email.strip().lower()
    admin = session.scalar(select(Usuario).where(Usuario.email == email))
    if admin is None:
        session.add(
            Usuario(
                nome=settings.seed_admin_nome.strip(),
                email=email,
                senha_hash=hash_senha(settings.seed_admin_password),
                papel="admin",
            )
        )

    categorias: dict[str, Categoria] = {}
    for nome in ("Ficção", "Técnico", "Infantil"):
        categoria = session.scalar(select(Categoria).where(Categoria.nome == nome))
        if categoria is None:
            categoria = Categoria(nome=nome, ativo=True)
            session.add(categoria)
            session.flush()
        categorias[nome] = categoria

    for categoria_nome, nome, descricao, preco in LIVROS:
        existe = session.scalar(select(Produto).where(Produto.nome == nome))
        if existe is not None:
            continue
        session.add(
            Produto(
                nome=nome,
                descricao=descricao,
                preco=Decimal(preco),
                estoque=10,
                imagem_url=None,
                ativo=True,
                categoria_id=categorias[categoria_nome].id,
            )
        )


def main() -> None:
    session = SessionLocal()
    try:
        semear(session)
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    main()
