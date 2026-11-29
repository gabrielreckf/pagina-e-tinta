# Processo

## O que este repositório é

Loja de livro físico, Página & Tinta. O guia AV5 manda a stack e os fluxos. Este padrão registra a decisão deste repo quando o guia deixa mais de um caminho.

Ordem já seguida: ambiente, banco, auth, catálogo da API, front do catálogo, carrinho, pedido, perfil. A conferência do zero é o bloco 9 do `CHECKLIST-MVP.md` e ainda não foi feita.

## Ao mudar alguma coisa

Atualizar, no mesmo trabalho, o arquivo de `docs/padrao/` do tema tocado.

| O que mudou | Atualizar |
| --- | --- |
| Porta, variável, imagem Docker, biblioteca | [`01-stack.md`](01-stack.md) |
| Tabela, coluna, check, seed | [`02-banco.md`](02-banco.md) e a migration Alembic |
| Rota, status, código de erro, quem pode chamar | [`03-api.md`](03-api.md) |
| Tela, rota do React, carrinho, token | [`04-frontend.md`](04-frontend.md) |
| Cor, tipo de letra, card, grade, foco | [`05-visual.md`](05-visual.md) |

Não copiar o contrato inteiro para o chat, para a rule e para o doc. A rule fica curta e aponta para cá.

Decisão entre dois caminhos válidos: parar, perguntar, e gravar a resposta em `docs/decisoes/` com o modelo de lá. A primeira decisão registrada é o carrinho no navegador.

## O que não fazer

- Trocar PostgreSQL, FastAPI ou React por outra stack.
- Envelope `{ "data": ... }` na resposta de sucesso.
- SQL concatenado. Consulta passa pelo SQLAlchemy.
- Tabela de carrinho enquanto a decisão do navegador estiver valendo.
- Preço ou total calculado no navegador e aceito pela API.
- Segredo no Git, no README ou neste diretório.
- Ponto extra antes da conferência final.

## Onde olhar

- Andamento dos blocos: `CHECKLIST-MVP.md` na raiz. Não duplicar essa lista aqui.
- Como subir: `README.md` na raiz.
- Swagger: `http://localhost:8000/docs`, sem login.
