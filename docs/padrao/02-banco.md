# Banco

Schema só por Alembic. A revisão inicial é `backend/alembic/versions/001_mvp.py`. Não criar tabela na mão e não editar revisão já aplicada: a mudança nova é outra revisão.

O DER está em [`../modelo/der.md`](../modelo/der.md). O modelo lógico, com colunas e restrições, está em [`../modelo/modelo-logico.md`](../modelo/modelo-logico.md).

Consulta e escrita passam pelo SQLAlchemy. Sem SQL concatenado com dado do usuário.

## Tabelas

Não existe `carrinho_item`.

| Tabela | Papel |
| --- | --- |
| `usuario` | `nome`, `email` único, `senha_hash`, `papel` `cliente` ou `admin` |
| `categoria` | `nome` único, `ativo` |
| `produto` | livro. `preco` e `estoque` com check. `categoria_id` com `ON DELETE RESTRICT`. `imagem_url` pode ser nula |
| `pedido` | `usuario_id`, `status`, `valor_total` já com desconto, `valor_desconto`, `cupom_id` opcional |
| `cupom` | código único, percentual, validade, `limite_uso` e `usos`. Desativar é `ativo = false` |
| `item_pedido` | `quantidade`, `preco_unitario` copiado na hora da compra |
| `avaliacao` | nota 1 a 5 e comentário. Uma linha por pessoa e livro. Só depois do pedido `entregue` |

Dinheiro é `NUMERIC(10,2)`. Na API sai como string com duas casas, por exemplo `"39.90"`. Não usar float.

Desativar categoria ou produto é `ativo = false`. Não apagar a linha.

O nome único da categoria é o texto gravado, já sem espaço nas pontas. Não é a versão em minúsculas.

## Seed

`backend/scripts/seed.py` é idempotente.

- Cria o admin com e-mail, nome e senha do ambiente só quando aquele e-mail não existe. Não atualiza admin antigo se as variáveis mudarem.
- Garante as categorias Ficção, Técnico e Infantil.
- Cria 15 livros se o nome ainda não existe. Estoque inicial 10. `imagem_url` nula.

Quem já comprou ou mudou estoque não volta ao seed sem `docker compose down -v`.
