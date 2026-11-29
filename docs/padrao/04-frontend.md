# Frontend

Código em `frontend/src`. Estado global em Context. A página lê `useAuth()` e `useCart()`. Não passar o token por props através de vários níveis.

O cliente HTTP é `frontend/src/api/client.js`. Erro da API vira `Error` com `message` igual à `mensagem`, mais `codigo` e `status`.

## Token

Chave `pagina_tinta_token` no `sessionStorage`. Ao abrir o site, se houver token, `GET /usuarios/me`. Se vier 401, apagar o token e seguir como visitante.

O visitante não grava o carrinho. Recarregar a aba zera o carrinho dele e mantém o login se houver token.

## Carrinho

Continua sem tabela `carrinho_item`. O visitante guarda os livros só na memória da aba. Quem está logado grava o carrinho em `sessionStorage`, na chave `pagina_tinta_carrinho_{id}`. Recarregar a aba devolve esses livros. Fechar a aba apaga o carrinho junto com a sessão. Detalhe em [`../decisoes/DEC-2026-11-24-carrinho-navegador.md`](../decisoes/DEC-2026-11-24-carrinho-navegador.md).

Cada item guarda `produto_id`, `nome`, `preco` (número só para a conta da tela), `quantidade` e `estoque` conhecido na hora em que o livro foi carregado.

- Somar não pode passar desse estoque. Se passar, a tela avisa "Quantidade acima do estoque." e não altera.
- O total estimado é visual. Não vai no `POST /pedidos`.
- Sem login, "Fechar pedido" vai para `/login` e volta para `/carrinho`.
- Com login, o POST manda só `produto_id` e `quantidade`.
- 201: esvaziar o carrinho e mostrar "Pedido realizado. Status: aguardando pagamento." com link para `/meus-pedidos`. O aviso continua visível com o carrinho vazio.
- 409: mostrar a `mensagem` e manter os itens.

Quem manda no estoque real é a API. O número guardado no Context pode estar velho.

## Rotas

| Caminho | Guarda | Estado atual |
| --- | --- | --- |
| `/` | pública | Catálogo. Busca, categoria, ordenação, visualização (grade ou lista) e página na query string |
| `/produtos/:id` | pública | Detalhe. 404 da API vira "Livro não encontrado" |
| `/carrinho` | pública | Fechar pedido exige login |
| `/login` | pública | Volta para a URL guardada ou `/` |
| `/cadastro` | pública | 201 vai para `/login` sem gravar token |
| `/meus-pedidos` | privada | Só os pedidos da pessoa. Busca por número, livro ou status. Abas: todos, comprar novamente e ainda não enviado. Pedido entregue oferece “Avaliar” em cada livro, indo para `#avaliacoes` no detalhe |
| `/perfil` | privada | E-mail só leitura. Nome editável. Senha é bloco opcional |
| `/admin/painel` | admin | Faturamento do período e livros mais vendidos, com cabeçalho fixo e ordenação por livro, quantidade ou valor |
| `/admin/cupons` | admin | Cria, edita e desativa cupom percentual, com validade e limite |
| `/admin/pedidos` | admin | Título e busca na mesma linha, filtro de status, paginação só abaixo da lista e só as transições permitidas |
| `/admin/categorias` | admin | Tabela com busca e cabeçalho fixo. Ordenação no cabeçalho (nome, livros e status). Nova categoria e edição em modal |
| `/admin/produtos` | admin | Lista com busca e categoria. Ordenação no cabeçalho da tabela (título, categoria, preço, estoque e status). Cabeçalho fixo ao rolar a página. Cadastro e edição com `FormProduto`, capa por arquivo, desativar livro |

Rota privada sem usuário vai para `/login` e guarda o caminho. Rota de admin sem usuário faz o mesmo. Cliente autenticado vê o título "Sem permissão".

O menu separa o índice (Catálogo e, só para admin, Categorias, Livros, Cupons e Pedidos) do grupo da direita (Entrar ou Meus pedidos, Carrinho, Painel só para admin, nome no Perfil e Sair). Admin não vê Meus pedidos no menu (a rota `/meus-pedidos` continua existindo). Não colocar link para uma tela que ainda não existe.

## Formulário

Validar no navegador antes do `fetch` em cadastro, login e perfil. Senha nova com menos de 8 caracteres, ou diferente da confirmação, não chama a API. Se a API recusar, mostrar `mensagem`. 422 não é sucesso.

Perfil com os três campos de senha vazios envia só `{ nome }`.
