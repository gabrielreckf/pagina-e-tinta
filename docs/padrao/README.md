# Padrão - Página & Tinta

Contrato do MVP da livraria. A rule `.cursor/rules/loja-mvp.mdc` aponta para cá. Se este índice e o código divergirem, vale o código até o documento ser corrigido no mesmo trabalho. Não manter as duas versões "por enquanto".

## Antes de alterar

1. Achar o arquivo do tema nesta tabela.
2. Se a mudança contradiz o arquivo, a rule ou o código, parar e perguntar. Ver `.cursor/rules/conflito-implementacao.mdc`.
3. Implementar só o caminho escolhido.
4. Atualizar o arquivo do tema na mesma alteração. Se houve escolha entre dois caminhos, gravar também em [`../decisoes/`](../decisoes/).

## Mapa

| Mudança | Arquivo |
| --- | --- |
| O que pode entrar, ordem, como registrar | [`00-processo.md`](00-processo.md) |
| Docker, ambiente, stack | [`01-stack.md`](01-stack.md) |
| Tabelas, dinheiro, seed, migration | [`02-banco.md`](02-banco.md) |
| Rotas, erro, auth, catálogo, pedido | [`03-api.md`](03-api.md) |
| Telas, carrinho, token, rotas do React | [`04-frontend.md`](04-frontend.md) |
| Cores, card, acessibilidade, 360px | [`05-visual.md`](05-visual.md) |

## Fora do MVP

Capa por arquivo, cupom percentual, avaliação e painel de indicadores já existem. Ainda fora: pytest, GitHub Actions e deploy público.
