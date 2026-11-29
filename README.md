# Página & Tinta

Livraria virtual - MVP. Carrinho fica no navegador; login só para fechar o pedido.

**Quem recebe só o ZIP:** siga [COMO-USAR.md](COMO-USAR.md) (Docker, `.env`, URLs e login admin).

## Subir no dia a dia

Recarrega a API e a tela ao salvar o arquivo.

```text
cp .env.example .env
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

## Conferência

Nginx entrega o build do Vite. É este comando que prova a entrega.

```text
docker compose up --build
```

- Loja: http://localhost:8080
- Swagger: http://localhost:8000/docs
- Admin: e-mail e senha de `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD` no `.env`

O `.env` não entra no Git. Para recriar banco, migration e seed do zero: `docker compose down -v` e depois o comando da conferência.

Contrato para a próxima alteração: [docs/padrao/README.md](docs/padrao/README.md).
