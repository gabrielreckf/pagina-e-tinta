# Modelo lógico

Tradução do DER para tabelas. A fonte executável são as migrations `001_mvp`, `002_cupom` e `003_avaliacao`. Não há tabela criada à mão. O diagrama lógico abaixo registra tabelas, colunas e chaves; as tabelas seguintes detalham tipos e restrições.

Dinheiro é `NUMERIC(10,2)`, nunca `FLOAT`. O ponto flutuante arredonda em binário e o centavo pode mudar. `NUMERIC` guarda o valor decimal exato, com duas casas.

`item_pedido.preco_unitario` copia o preço do livro na hora da compra. Alterar `produto.preco` depois não mexe no pedido antigo.

Produto e categoria com pedido não são apagados. `ativo` passa a falso. As chaves estrangeiras usam `ON DELETE RESTRICT`.

```mermaid
erDiagram
  usuario ||--o{ pedido : usuario_id
  categoria ||--o{ produto : categoria_id
  pedido ||--|{ item_pedido : pedido_id
  produto ||--o{ item_pedido : produto_id
  cupom ||--o{ pedido : cupom_id
  usuario ||--o{ avaliacao : usuario_id
  produto ||--o{ avaliacao : produto_id

  usuario {
    int id PK
    varchar_120 nome
    varchar_180 email UK
    varchar_255 senha_hash
    varchar_20 papel
    timestamptz criado_em
  }
  categoria {
    int id PK
    varchar_80 nome UK
    boolean ativo
  }
  produto {
    int id PK
    varchar_160 nome
    text descricao
    numeric_10_2 preco
    int estoque
    varchar_500 imagem_url
    boolean ativo
    int categoria_id FK
    timestamptz criado_em
  }
  cupom {
    int id PK
    varchar_30 codigo UK
    numeric_5_2 percentual
    timestamptz valido_de
    timestamptz valido_ate
    int limite_uso
    int usos
    boolean ativo
  }
  pedido {
    int id PK
    int usuario_id FK
    int cupom_id FK
    varchar_32 status
    numeric_10_2 valor_total
    numeric_10_2 valor_desconto
    timestamptz criado_em
  }
  item_pedido {
    int id PK
    int pedido_id FK
    int produto_id FK
    int quantidade
    numeric_10_2 preco_unitario
  }
  avaliacao {
    int id PK
    int usuario_id FK
    int produto_id FK
    int nota
    varchar_500 comentario
    timestamptz criado_em
  }
```

As chaves estrangeiras usam `ON DELETE RESTRICT`. O diagrama mostra os índices por meio das observações nas definições das colunas abaixo. As restrições `CHECK` e os valores padrão também estão detalhados por tabela.

## usuario

| Coluna | Tipo | Restrição |
| --- | --- | --- |
| id | INTEGER | PK, identity |
| nome | VARCHAR(120) | NOT NULL |
| email | VARCHAR(180) | NOT NULL, UNIQUE |
| senha_hash | VARCHAR(255) | NOT NULL |
| papel | VARCHAR(20) | NOT NULL, CHECK `cliente` ou `admin` |
| criado_em | TIMESTAMPTZ | NOT NULL, default `now()` |

## categoria

| Coluna | Tipo | Restrição |
| --- | --- | --- |
| id | INTEGER | PK, identity |
| nome | VARCHAR(80) | NOT NULL, UNIQUE |
| ativo | BOOLEAN | NOT NULL, default verdadeiro |

## produto

| Coluna | Tipo | Restrição |
| --- | --- | --- |
| id | INTEGER | PK, identity |
| nome | VARCHAR(160) | NOT NULL. Índice `ix_produto_nome` |
| descricao | TEXT | NOT NULL |
| preco | NUMERIC(10,2) | NOT NULL, CHECK `preco > 0` |
| estoque | INTEGER | NOT NULL, CHECK `estoque >= 0` |
| imagem_url | VARCHAR(500) | nulo permitido |
| ativo | BOOLEAN | NOT NULL, default verdadeiro |
| categoria_id | INTEGER | NOT NULL, FK `categoria(id)` ON DELETE RESTRICT. Índice `ix_produto_categoria_id` |
| criado_em | TIMESTAMPTZ | NOT NULL, default `now()` |

## pedido

| Coluna | Tipo | Restrição |
| --- | --- | --- |
| id | INTEGER | PK, identity |
| usuario_id | INTEGER | NOT NULL, FK `usuario(id)` ON DELETE RESTRICT. Índice `ix_pedido_usuario_id` |
| status | VARCHAR(32) | NOT NULL, CHECK `aguardando_pagamento`, `pago`, `enviado`, `entregue` ou `cancelado` |
| valor_total | NUMERIC(10,2) | NOT NULL, CHECK `valor_total > 0`. É o valor a pagar, já com desconto |
| valor_desconto | NUMERIC(10,2) | NOT NULL, default 0, CHECK `valor_desconto >= 0` |
| cupom_id | INTEGER | nulo permitido, FK `cupom(id)` ON DELETE RESTRICT |
| criado_em | TIMESTAMPTZ | NOT NULL, default `now()` |

## cupom

| Coluna | Tipo | Restrição |
| --- | --- | --- |
| id | INTEGER | PK, identity |
| codigo | VARCHAR(30) | NOT NULL, UNIQUE |
| percentual | NUMERIC(5,2) | NOT NULL, CHECK maior que 0 e até 100 |
| valido_de | TIMESTAMPTZ | NOT NULL |
| valido_ate | TIMESTAMPTZ | NOT NULL, CHECK depois de `valido_de` |
| limite_uso | INTEGER | NOT NULL, CHECK maior que 0 |
| usos | INTEGER | NOT NULL, default 0, CHECK de 0 até `limite_uso` |
| ativo | BOOLEAN | NOT NULL, default verdadeiro |

## item_pedido

| Coluna | Tipo | Restrição |
| --- | --- | --- |
| id | INTEGER | PK, identity |
| pedido_id | INTEGER | NOT NULL, FK `pedido(id)` ON DELETE RESTRICT. Índice `ix_item_pedido_pedido_id` |
| produto_id | INTEGER | NOT NULL, FK `produto(id)` ON DELETE RESTRICT |
| quantidade | INTEGER | NOT NULL, CHECK `quantidade > 0` |
| preco_unitario | NUMERIC(10,2) | NOT NULL, CHECK `preco_unitario > 0` |

## avaliacao

| Coluna | Tipo | Restrição |
| --- | --- | --- |
| id | INTEGER | PK, identity |
| usuario_id | INTEGER | NOT NULL, FK `usuario(id)` ON DELETE RESTRICT |
| produto_id | INTEGER | NOT NULL, FK `produto(id)` ON DELETE RESTRICT. Índice `ix_avaliacao_produto_id` |
| nota | INTEGER | NOT NULL, CHECK de 1 a 5 |
| comentario | VARCHAR(500) | NOT NULL, CHECK de 1 a 500 caracteres |
| criado_em | TIMESTAMPTZ | NOT NULL, default `now()` |

`UNIQUE (usuario_id, produto_id)`. A API só grava se existir item de pedido `entregue` daquela pessoa naquele livro.

Pedido, itens e baixa de estoque entram na mesma transação. Se um item não tiver estoque, nada é gravado e a API responde 409.
