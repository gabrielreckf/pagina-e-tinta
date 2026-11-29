# DEC-2026-11-24-painel

O guia pede faturamento por período e produtos mais vendidos, sem dizer quais status entram na conta.

## Caminhos

1. Somar todo pedido que não está cancelado, inclusive `aguardando_pagamento`.
2. Somar só `pago`, `enviado` e `entregue`.
3. Ranquear livros pela quantidade.
4. Ranquear livros pelo valor.

## Escolha

Caminhos 2 e 3. Faturamento é dinheiro já marcado como pago. O ranking usa a quantidade. O valor ao lado é a soma de `quantidade * preco_unitario`, sem ratear o cupom do pedido.

`GET /painel` com `de` e `ate`. A tela é `/admin/painel`.
