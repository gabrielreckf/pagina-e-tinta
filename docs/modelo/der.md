# Modelo conceitual (DER)

Livraria Página & Tinta. Sete entidades. O carrinho não é entidade: fica no navegador até o fechamento do pedido. Justificativa em [`../decisoes/DEC-2026-11-24-carrinho-navegador.md`](../decisoes/DEC-2026-11-24-carrinho-navegador.md). O cupom é o ponto extra de desconto: validade, limite de uso e percentual. O valor abatido fica gravado no pedido.

`item_pedido` é o detalhe do pedido. Liga pedido e produto e guarda a quantidade e o preço daquela compra. É o mestre-detalhe pedido, item e produto.

```mermaid
erDiagram
  USUARIO ||--o{ PEDIDO : faz
  CATEGORIA ||--o{ PRODUTO : classifica
  PEDIDO ||--|{ ITEM_PEDIDO : contem
  PRODUTO ||--o{ ITEM_PEDIDO : aparece_em
  CUPOM ||--o{ PEDIDO : abate
  USUARIO ||--o{ AVALIACAO : escreve
  PRODUTO ||--o{ AVALIACAO : recebe
```

| Relação | Cardinalidade | Leitura |
| --- | --- | --- |
| Usuário e pedido | 1:N | Um usuário faz zero ou mais pedidos. Todo pedido tem um usuário. |
| Categoria e produto | 1:N | Uma categoria classifica zero ou mais livros. Todo livro tem uma categoria. |
| Pedido e item | 1:N | Um pedido contém um ou mais itens. Todo item pertence a um pedido. |
| Produto e item | 1:N | Um livro aparece em zero ou mais itens. Todo item aponta para um livro. |
| Cupom e pedido | 1:N | Um cupom abate zero ou mais pedidos. O pedido pode não ter cupom. |
| Usuário e avaliação | 1:N | Uma pessoa escreve zero ou mais avaliações, uma por livro. |
| Produto e avaliação | 1:N | Um livro recebe zero ou mais avaliações. |

Categoria e livro podem ser desativados. A linha permanece, para o pedido antigo continuar apontando para o livro.

O DER mostra as entidades e seus relacionamentos. As colunas, tipos e restrições estão no [modelo lógico](modelo-logico.md).
