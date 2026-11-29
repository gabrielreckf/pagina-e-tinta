# DEC-2026-11-24-carrinho-navegador

## Contexto

O guia aceita carrinho no navegador (exemplo A) ou carrinho no banco. Os dois ao mesmo tempo deixariam rota, tela e tabela duplicadas.

## Opções

1. Carrinho só no navegador, também para quem já entrou. Login só na hora de fechar o pedido.
2. Carrinho no banco quando houver login, e no navegador quando não houver.

## Decisão

Sem tabela `carrinho_item`. O visitante fica só na memória da aba. Quem está logado grava o carrinho no `sessionStorage` da aba, separado por usuário.

Atualização pedida pelo responsável: recarregar com a sessão aberta não pode esvaziar o carrinho. O banco continua fora. Fechar a aba apaga o carrinho, como apaga o token.

## Consequência

Não criar `carrinho_item`. `POST /pedidos` recebe `produto_id`, quantidade e o cupom opcional. O visitante perde o carrinho ao recarregar. O usuário logado recupera o dele na mesma aba. Contrato em [`../padrao/04-frontend.md`](../padrao/04-frontend.md).
