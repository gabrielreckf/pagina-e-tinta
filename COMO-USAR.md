# Como usar o projeto (ZIP)

Guia para quem recebe o arquivo compactado, sem Git nem repositório remoto.

## O que é

Livraria **Página & Tinta**: catálogo, carrinho, pedidos, cupons e área admin. Tudo sobe com **Docker**.

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e **em execução** (Mac, Windows ou Linux).
- Portas livres na máquina: **8080** (loja), **8000** (API) e **5432** (banco), salvo se você mudar no `.env`.

## Passo a passo

1. Descompacte o ZIP em uma pasta (ex.: `Projeto-Gabriel`).
2. Abra um terminal **dentro dessa pasta** (onde ficam `docker-compose.yml` e `README.md`).
3. Crie o arquivo de configuração:

   ```text
   cp .env.example .env
   ```

4. (Opcional, mas recomendado.) Edite o `.env` e troque pelo menos:
   - `POSTGRES_PASSWORD`
   - `JWT_SECRET` (frase longa e aleatória)
   - `SEED_ADMIN_PASSWORD` (senha do admin da loja)

   O login do admin será o e-mail em `SEED_ADMIN_EMAIL` (padrão: `admin@paginaetinta.local`) e a senha que você definir em `SEED_ADMIN_PASSWORD`.

5. Suba os containers (primeira vez pode demorar alguns minutos):

   ```text
   docker compose up --build
   ```

6. Quando aparecer algo como “Uvicorn running” e o front estiver pronto, abra no navegador:

   | O quê | Endereço |
   | --- | --- |
   | Loja | http://localhost:8080 |
   | Documentação da API (Swagger) | http://localhost:8000/docs |

7. Para parar: `Ctrl+C` no terminal. Para encerrar os containers em segundo plano: `docker compose down`.

## O que testar na loja

- **Visitante:** catálogo, detalhe do livro, carrinho (itens somem se fechar a aba sem login).
- **Cliente:** cadastro em “Entrar” → criar conta → login → fechar pedido → “Meus pedidos”.
- **Admin:** login com o e-mail e senha do seed → menu com Categorias, Livros, Cupons, Pedidos e Painel.

## Modo desenvolvimento (só se for alterar código)

Recarrega a API e a tela ao salvar arquivo:

```text
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Mesmas URLs. Use este modo apenas para programar; para **apenas demonstrar** a loja, basta `docker compose up --build`.

## Recriar banco do zero

Apaga dados locais e roda migration + seed de novo:

```text
docker compose down -v
docker compose up --build
```

## Problemas comuns

| Sintoma | O que fazer |
| --- | --- |
| Porta em uso | Feche outro serviço na 8080/8000 ou altere portas no Compose/.env |
| Tela não abre | Confira se o Docker Desktop está rodando e se o comando ainda está ativo |
| Login admin não funciona | Use o e-mail e a senha do **seu** `.env` (`SEED_ADMIN_*`), não de outro ambiente |
| “Sem permissão” no admin | Entre com a conta criada no seed (admin), não com cliente |

## O que quem envia o ZIP deve incluir

- Código do projeto (pastas `backend`, `frontend`, `docs`, arquivos Compose, `.env.example`).
- Este arquivo e o `README.md`.

## O que **não** deve ir no ZIP

- Arquivo `.env` com senhas reais de quem enviou (cada pessoa cria o próprio a partir de `.env.example`).
- Pastas `node_modules/`, `frontend/dist/`, `__pycache__/`, `.venv/` (o Docker reinstala na build).

## Documentação técnica (opcional)

Contrato da aplicação e decisões de projeto: pasta `docs/padrao/`. Checklist do MVP: `CHECKLIST-MVP.md` na raiz.