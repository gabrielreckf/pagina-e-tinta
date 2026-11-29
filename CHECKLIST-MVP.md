# Checklist do MVP - Página & Tinta

Ordem do guia. Os obrigatórios estão nos blocos 1 a 9. Os opcionais da seção 3.2 estão no bloco 10.

## 1. Ambiente

- [x] `.env.example` sem segredo real e `.env` fora do Git
- [x] Docker Compose: Postgres 16, API e web; API só sobe com o banco saudável
- [x] Subida da API roda migration, seed e uvicorn
- [x] Front gera o build e o Nginx só entrega o React, sem esconder a API
- [x] CORS limitado à origem do front
- [x] README com subir, loja, Swagger e login do admin

## 2. Banco

- [x] Tabelas `usuario`, `categoria`, `produto`, `pedido`, `item_pedido`
- [x] Dinheiro em `NUMERIC(10,2)`, checks, chaves estrangeiras e índices do guia
- [x] Sem tabela de carrinho
- [x] Seed idempotente: admin do ambiente, 3 categorias, 15 livros, estoque 10, capa vazia

## 3. Auth e usuários

- [x] `POST /auth/registro` cria só cliente e devolve 201
- [x] E-mail duplicado devolve 409
- [x] `POST /auth/login` devolve JWT; e-mail inexistente e senha errada usam a mesma frase
- [x] Senha com no mínimo 8 caracteres, e-mail normalizado, hash bcrypt
- [x] `GET /usuarios/me` e `PUT /usuarios/me` (nome e senha; e-mail e papel não mudam)
- [x] Sem token ou token inválido: 401 `NAO_AUTENTICADO`
- [x] Swagger com exemplo de login

## 4. Categorias, produtos e catálogo

- [x] `GET /categorias` público, só ativas, em ordem de nome
- [x] Admin cria, edita e desativa categoria; nome repetido devolve 409
- [x] `GET /categorias/todas` inclui inativas
- [x] `GET /produtos` com busca, categoria e paginação, só ativos
- [x] `GET /produtos/{id}` devolve 404 se o livro não existe ou está inativo
- [x] Admin cria, edita e desativa produto; preço e estoque validados; URL vazia vira nulo
- [x] `GET /produtos/admin` inclui inativos
- [x] Cliente nessas rotas: 403. Sem token: 401

## 5. Front: layout, catálogo, detalhe, login e cadastro

- [x] Identidade de livraria em todas as telas (papel, tinta, vinho)
- [x] `Layout`, `EstadoTela`, `Campo`, `Aviso`, `CardProduto`, `Paginacao`
- [x] `AuthContext` com token em `sessionStorage` (`pagina_tinta_token`)
- [x] Catálogo com busca, filtro e paginação na query string
- [x] Detalhe do livro, estoque e botão desabilitado quando esgotado
- [x] Cadastro não guarda token: depois do 201 vai para o login
- [x] Login entra e volta para a URL que a pessoa queria abrir
- [x] Visitante consegue adicionar ao carrinho; login só ao fechar pedido

## 6. Carrinho no navegador

- [x] `CartContext`: adicionar, alterar quantidade, remover e total estimado
- [x] Quantidade não passa do estoque conhecido na hora; se passar, avisa e não altera
- [x] Página `/carrinho` com vazio, linhas e total estimado
- [x] Visitante não grava o carrinho. Quem está logado grava em `sessionStorage`, na chave do próprio usuário
- [x] Recarregar zera o carrinho do visitante e devolve o carrinho de quem está logado

## 7. Pedido e status

- [x] `POST /pedidos` aceita só `produto_id` e quantidade; preço sai do servidor
- [x] Uma transação trava o produto, baixa o estoque e grava pedido e itens
- [x] Pedido nasce `aguardando_pagamento`
- [x] Estoque insuficiente: 409 e nada gravado
- [x] `GET /pedidos/meus` lista só os pedidos de quem está logado
- [x] Admin lista todos e filtra por status
- [x] Admin muda status só nas transições permitidas; inválida devolve 409
- [x] Cancelar `aguardando_pagamento` ou `pago` devolve o estoque
- [x] Telas de fechar pedido, meus pedidos e pedidos do admin
- [x] Se o fechamento falhar, o carrinho permanece

## 8. Perfil e revisão das telas

- [x] Perfil: e-mail só leitura, editar nome, trocar senha como bloco opcional
- [x] Rota privada manda para o login e guarda o destino
- [x] Rota de admin sem login vai para o login; cliente vê “Sem permissão”
- [x] Área administrativa: categorias, livros (`FormProduto`) e pedidos (guia 6.2)
- [x] Um `h1` por página, label visível, foco no teclado, estados carregando, erro e vazio
- [x] Catálogo, detalhe e carrinho usáveis em 360px

## 9. Conferência antes de encerrar o MVP

Conferência feita com `docker compose down -v` e `docker compose up --build` (build do Nginx, sem `docker-compose.dev.yml`). Dia a dia continua no README com o arquivo dev.

### Subida e repositório

- [x] `docker compose down -v` e `docker compose up --build` recriam tudo (migration, seed, 15 livros)
- [x] Repositório sem `.env` e com `.env.example`
- [x] Contrato documentado em `docs/padrao/` e decisão do carrinho em `docs/decisoes/`

### Catálogo público (guia seção 7)

- [x] Catálogo abre com 15 livros e 3 categorias; com 12 por página aparece a página 2
- [x] Busca por “Dom” acha Dom Casmurro; filtro Infantil não mostra livro técnico
- [x] Estoque 0 mostra “Esgotado” e desabilita o botão
- [x] Identidade de livraria no build (papel `#f6f1e7`, vinho `#6b2d3c`, marca e navegação do novo layout)

### Cliente e pedido

- [x] Cliente cadastra, entra, fecha pedido e o estoque cai; pedido nasce `aguardando_pagamento`
- [x] Pedido acima do estoque restante devolve 409 e não grava pedido novo
- [x] Cliente A não vê pedido do cliente B
- [x] Carrinho no navegador: visitante adiciona, login só ao fechar; recarregar zera o carrinho do visitante e mantém o de quem está logado
- [x] Tela `/meus-pedidos` e `/perfil` após login

### Permissões

- [x] Cliente em `GET /pedidos` e `POST /produtos`: 403. Sem token: 401

### Admin (API + telas do MVP)

- [x] Admin: CRUD de categoria e produto na API e nas telas `/admin/categorias` e `/admin/produtos`. Desativar livro some do catálogo público e continua em `GET /produtos/admin`
- [x] Pedido antigo guarda `preco_unitario`; mudar preço depois não altera item já vendido
- [x] Tela `/admin/pedidos` com filtro de status e transições permitidas
- [x] Status segue aguardando → pago → enviado → entregue; cancelar antes do envio devolve estoque

### Documentação da API

- [x] Swagger em `/docs` sem login, com exemplo nas rotas de login e de criar produto

### Celular

- [x] Catálogo, detalhe e carrinho usáveis em 360px (bloco 8)

### Seção 5 do guia (modelagem)

- [x] DER em `docs/modelo/der.md` e modelo lógico em `docs/modelo/modelo-logico.md`, alinhados à migration `001_mvp`

## 10. Opcionais do guia (seção 3.2)

- [x] Upload de imagem do produto para armazenamento de arquivos (em vez de URL). Admin envia JPG, PNG ou WebP em `POST /produtos/capas`; o arquivo fica em `backend/uploads/capas` e a capa entra no livro ao salvar
- [x] Cupom de desconto com validade e limite de uso. Percentual, período e teto de usos. O desconto sai no servidor. Cancelar o pedido devolve o uso
- [x] Avaliação de produtos (nota e comentário) apenas por quem comprou. Pedido `entregue`, uma por pessoa e livro. Estrelas no card; média, textos e formulário no detalhe
- [x] Painel administrativo com indicadores (faturamento por período, produtos mais vendidos). `GET /painel`, tela `/admin/painel`. Conta `pago`, `enviado` e `entregue`
- [ ] Testes automatizados da API (pytest) executados em pipeline de CI (GitHub Actions)
- [ ] Deploy público do sistema (link acessível na apresentação)