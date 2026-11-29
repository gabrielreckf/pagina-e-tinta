# Stack e ambiente

## Peças

| Peça | O que é |
| --- | --- |
| Banco | PostgreSQL 16, serviço `db` |
| API | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, bcrypt, PyJWT |
| Web | React 18, Vite, React Router 6, `fetch`, Context. Na conferência, o Nginx entrega o build |
| Compose | `db`, `api`, `web`. A API só sobe com o banco saudável |

Portas locais: banco `5432`, API `8000`, loja `8080` (dev com Vite no host; conferência com nginx no mesmo mapeamento).

O front de produção não usa proxy do Vite. `VITE_API_URL` entra no build. O padrão do Compose é `http://localhost:8000`. CORS da API aceita `CORS_ORIGINS`, no exemplo `http://localhost:8080`. Não usar `*`.

## Dia a dia e conferência

No dia a dia, a loja sobe com `docker-compose.dev.yml` junto do Compose principal. A API usa Uvicorn com `--reload` e a pasta `backend` montada. A tela usa o Vite (porta 8080), com a pasta `frontend` montada. Salvar o arquivo recarrega o processo. O navegador abre em `http://localhost:8080`.

A conferência não usa esse arquivo. `docker compose up --build` gera o build do Vite e o Nginx entrega a pasta `dist`. O Uvicorn dessa subida não tem `--reload`.

## Subida da API

O comando do container roda, nesta ordem: `alembic upgrade head`, `python scripts/seed.py`, uvicorn em `0.0.0.0:8000`. No modo de desenvolvimento, o mesmo comando ganha `--reload`.

Para recriar banco, migration e seed: `docker compose down -v` e depois `docker compose up --build`. Sem `-v`, o volume `pgdata` permanece e o seed não regrava admin nem livro que já existem.

## Variáveis

Ficam no `.env`, fora do Git. O modelo sem segredo real é `.env.example`.

| Variável | Uso |
| --- | --- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Banco. A URL da API é montada no Compose |
| `JWT_SECRET`, `JWT_EXPIRE_MINUTES` | Assinatura do token. O padrão de expiração é 480 minutos |
| `CORS_ORIGINS` | Origem do navegador |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_NOME`, `SEED_ADMIN_PASSWORD` | Admin criado pelo seed, se aquele e-mail ainda não existe |
| `VITE_API_URL` | Endereço da API gravado no build do front |

A senha do Postgres no volume já criado não muda só porque o `.env` mudou. É preciso `ALTER USER` no banco que está rodando, ou `docker compose down -v` para o init aplicar a senha nova.

Trocar `JWT_SECRET` invalida os tokens já emitidos.
