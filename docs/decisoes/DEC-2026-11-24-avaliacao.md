# DEC-2026-11-24-avaliacao

O guia pede nota e comentário só de quem comprou, sem dizer o status do pedido, a quantidade de avaliações nem onde a média aparece.

## Caminhos

1. Avaliar a partir de `pago`.
2. Avaliar só depois de `entregue`.
3. Várias avaliações da mesma pessoa no mesmo livro.
4. Uma avaliação por pessoa e livro.
5. Média só no detalhe.
6. Estrelas da média no card e o texto no detalhe.

## Escolha

Caminhos 2, 4 e 6. Receber o livro é o pedido `entregue`. A segunda tentativa devolve 409. O card mostra só as estrelas. O detalhe mostra média, comentários e o formulário.

Tabela `avaliacao` na migration `003_avaliacao`.
