# API

Sucesso devolve o JSON do recurso, sem envelope `data`. Erro:

```json
{ "codigo": "TEXTO_CURTO", "mensagem": "frase para a tela" }
```

Validação do Pydantic: 422 `DADOS_INVALIDOS`, mensagem `Campo inválido: {campo}.`

Token no header `Authorization: Bearer`. Sem token ou token inválido: 401 `NAO_AUTENTICADO`. Cliente em rota de admin: 403 `SEM_PERMISSAO`.

A sessão da requisição já abre transação quando o usuário é carregado. Serviço que grava usa `commit` no sucesso e `rollback` no erro. Não chamar `session.begin()` de novo nessa mesma sessão.

## Auth e perfil

| Método e caminho | Quem | O que faz |
| --- | --- | --- |
| `POST /auth/registro` | público | Cria só `cliente`. 201 sem token. E-mail repetido: 409 `CONFLITO` |
| `POST /auth/login` | público | Devolve token e usuário. E-mail inexistente e senha errada usam a mesma frase: "E-mail ou senha inválidos." |
| `GET /usuarios/me` | logado | `{ id, nome, email, papel }` |
| `PUT /usuarios/me` | logado | Muda nome. Senha nova é opcional e exige `senha_atual`. E-mail e papel não mudam |

Senha de 8 a 72 caracteres, hash bcrypt. E-mail entra sem espaço e em minúsculas. Domínio `.local` é aceito para o admin de exemplo. O cadastro não devolve token.

Senha atual errada no perfil: 422 "Senha atual inválida." Não é 401, para a sessão continuar.

Claims do JWT: `sub` (id em string), `papel`, `exp`. Algoritmo HS256. Segredo só em `JWT_SECRET`.

## Catálogo

| Método e caminho | Quem | O que faz |
| --- | --- | --- |
| `GET /categorias` | público | Só ativas, por nome |
| `GET /categorias/todas` | admin | Inclui inativas, `total_livros` e `livros_ativos`. Rota declarada antes de `/{id}` |
| `POST /categorias` | admin | Cria. Nome repetido: 409 |
| `PUT /categorias/{id}` | admin | Edita |
| `DELETE /categorias/{id}` | admin | Desativa. 204 |
| `GET /produtos` | público | Só ativos. Busca, categoria, paginação e ordenação (`nome`, `preco_asc`, `preco_desc`, `estoque_asc`, `estoque_desc`, `categoria_asc`, `categoria_desc`, `status_asc`, `status_desc`, `recentes` por `criado_em`). `por_pagina` padrão 12, máximo 50 |
| `GET /produtos/admin` | admin | Inclui inativos. Rota declarada antes de `/{id}` |
| `GET /produtos/{id}` | público | Inativo ou inexistente: 404 "Livro não encontrado." Com token, diz se a pessoa pode avaliar. Traz `relacionados` (mesma categoria) e `comprados_juntos` (outros livros dos mesmos pedidos) |
| `POST /produtos/{id}/avaliacoes` | cliente | Nota 1 a 5 e comentário. Exige pedido `entregue` desse livro. Segunda avaliação: 409 |
| `POST /produtos/capas` | admin | Recebe arquivo JPG, PNG ou WebP até 2 MB. Devolve `{ imagem_url }`. Rota antes de `/{id}` |
| `POST /produtos` | admin | Cria. Preço maior que zero. Estoque inteiro maior ou igual a zero. Categoria precisa estar ativa |
| `PUT /produtos/{id}` | admin | Edita |
| `DELETE /produtos/{id}` | admin | Desativa. 204 |

A lista e o detalhe trazem `media_nota` e `total_avaliacoes`. O detalhe também traz `avaliacoes`, `pode_avaliar` e `ja_avaliou`. Sem token, os dois últimos vêm falsos.

URL de capa vazia vira nulo. Se vier preenchida, começa com `http://` ou `https://` e tem no máximo 500 caracteres. O admin também pode enviar um arquivo em `POST /produtos/capas`; a API grava em `backend/uploads/capas` e devolve a URL pública. O formulário só persiste a capa no livro ao salvar. Preço na resposta é string de duas casas.

As telas `/admin/categorias` e `/admin/produtos` consomem estas rotas, sem API paralela.

## Pedido

`POST /pedidos` recebe `{ "itens": [{ "produto_id", "quantidade" }], "cupom_codigo": "TINTA10" }`. O código é opcional. Preço, total e desconto mandados pelo navegador são ignorados. O preço unitário é copiado do banco. Quantidade repetida do mesmo livro soma antes de travar o estoque.

Uma transação trava os produtos com `FOR UPDATE`, em ordem crescente de id, aplica o cupom se houver, baixa o estoque e grava pedido e itens. O pedido nasce `aguardando_pagamento`. `valor_total` já vem com o desconto. `valor_desconto` guarda o abatimento.

## Cupom

Desconto percentual sobre o total dos itens. O uso só conta no fechamento do pedido. Cancelar `aguardando_pagamento` ou `pago` devolve esse uso.

| Método e caminho | Quem | O que faz |
| --- | --- | --- |
| `POST /cupons/consultar` | público | Simula código, itens, desconto e total. Não gasta uso |
| `GET /cupons` | admin | Lista códigos, validade, usos e limite |
| `POST /cupons` | admin | Cria. Código repetido: 409 |
| `PUT /cupons/{id}` | admin | Edita percentual, validade, limite e ativo. O limite não pode ficar abaixo dos usos |
| `DELETE /cupons/{id}` | admin | Desativa. 204 |

Código de 3 a 30 letras ou números, gravado em maiúsculas. Percentual maior que 0 e até 100. A validade final precisa ser depois do início. Fora da validade ou inativo: 422 "Cupom inválido." ou "Cupom fora da validade." Limite estourado: 409 "Cupom esgotado." Desconto que zera o pedido: 422.

| Situação | Resposta |
| --- | --- |
| Lista vazia | 422 `CARRINHO_VAZIO` |
| Livro inexistente ou inativo | 404 "Produto indisponível." |
| Quantidade maior que o estoque | 409 `SEM_ESTOQUE`. Nada fica gravado e o estoque não muda |
| Filtro de status inválido na lista admin | 422 "Dados inválidos." |

`GET /pedidos/meus` lista só os pedidos do token, do mais novo para o mais antigo. Cada item traz nome, quantidade, preço unitário, `imagem_url` e `categoria_nome` para a capa pequena na tela.

`GET /pedidos` é do admin, paginado, padrão 20 e máximo 50, com filtro opcional de status e busca opcional (`busca`) por número do pedido, nome, e-mail do cliente ou título do livro.

`GET /painel` é do admin. Query `de` e `ate` no formato `AAAA-MM-DD`, fuso `America/Sao_Paulo`. Sem datas, vale o mês corrente até hoje. Faturamento soma `valor_total` dos pedidos `pago`, `enviado` e `entregue`. Mais vendidos são os 8 livros com maior quantidade nesse conjunto. Período invertido ou maior que 366 dias: 422.

`PATCH /pedidos/{id}/status` é do admin. Transição fora da tabela: 409 `STATUS_INVALIDO`.

| De | Pode ir para |
| --- | --- |
| `aguardando_pagamento` | `pago`, `cancelado` |
| `pago` | `enviado`, `cancelado` |
| `enviado` | `entregue` |
| `entregue` | nenhuma |
| `cancelado` | nenhuma |

Cancelar `aguardando_pagamento` ou `pago` devolve a quantidade ao estoque. Cancelar `enviado` ou `entregue` não é permitido e não devolve estoque.
