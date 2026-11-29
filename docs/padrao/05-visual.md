# Visual

A interface segue livraria de livro físico. CSS próprio em `frontend/src/styles/global.css`. A rule curta é `.cursor/rules/identidade-visual.mdc`. Bootstrap, Tailwind ou biblioteca de componentes só se a livraria ficar mais coerente com isso.

## Cores e tipo

| Papel | Valor |
| --- | --- |
| Fundo de papel | `#f6f1e7` |
| Texto, tinta | `#2a2118` |
| Destaque, vinho | `#6b2d3c` |

Favicon: `frontend/public/favicon.svg`, marcador vinho sobre fundo de papel (mesmo símbolo da marca). SVG próprio, sem licença de terceiros.

Sem painel azul de sistema. Barras de rolagem finas, em tom de linha (`#c6b8a5`) sobre o fundo de papel — a da página e a da tabela de livros no admin usam o mesmo desenho. O nome Página & Tinta usa serifa, como capa. Cada título de tela (`h1`) usa Cormorant Garamond — serif de leitura, mais editorial que a Georgia da marca. Campo, botão, tabela e o miolo da página usam fonte de tela.

A página usa a largura da janela, com uma faixa de 60 px de cada lado. O menu pode quebrar linha.

## Margens e rodapé

O fundo é o papel da loja em toda a janela. Em páginas curtas, o rodapé alcança a base da janela. A assinatura traz nome, frase da loja e dados fictícios de visita (endereço em Campinas, horário, e-mail e telefone). Uma pequena pilha de três livros nas cores das coleções fica no canto.

## Botões e seletores

As ações principais usam fundo vinho liso, texto claro e cantos suavemente arredondados. Filtrar usa fundo creme e borda fina. Os seletores usam a cor do papel e uma seta vinho.

## Cabeçalho

A marca em serifa traz um marcador vinho e fica alinhada ao menu na mesma linha, quando a largura alcança. Catálogo usa o mesmo link dos demais: texto, separador e marcador vinho só na página atual. Para clientes, Meus pedidos fica ao lado de Catálogo. Para administradores, Catálogo, categorias, livros, cupons e pedidos ficam no menu principal. O grupo da conta reúne carrinho, Painel (só admin, entre carrinho e perfil), nome e saída. No admin, a primeira linha traz marca e conta; a gestão do catálogo fica na linha de baixo. Visitante e cliente, em telas largas, podem ter marca, menu e conta numa única linha. O carrinho mostra a quantidade de exemplares quando há itens.

## Login e cadastro

As duas telas usam uma ficha de leitor centralizada de até 440 px, com superfície de papel claro, marcador vinho na borda superior e filete duplo sob o título em serifa. O botão principal ocupa a largura do formulário. O link para alternar entre entrar e criar conta fica no rodapé da ficha.

No cadastro, o rótulo da senha informa o mínimo de oito caracteres antes do envio. Erros de campo aparecem junto à entrada correspondente.

## Carrinho

O carrinho segue o formato de um recibo, com papel claro, borda superior vinho e uma segunda borda na base que sugere outra folha. No desktop, os cabeçalhos identificam livro, preço unitário, quantidade e subtotal. Títulos usam serifa, valores ficam alinhados à direita e linhas tracejadas separam os itens. Até 699 px, o título ocupa a primeira linha e cada valor recebe seu próprio rótulo.

Um filete tracejado separa o cupom dos itens. O código fica no campo com rótulo visível e a ação “Aplicar cupom” é um link de texto. O desconto confirmado aparece à direita, em vinho e serifa. Um filete duplo separa o total estimado dos itens. A ação principal é “Fechar pedido” e ocupa a largura do recibo. No estado vazio, o recibo oferece “Explorar o catálogo”. Após a compra, exibe a confirmação, o status de pagamento e o link “Ver meus pedidos”. Até 699 px, o cupom empilha e o desconto alinha à esquerda.

## Catálogo e capas

O título “Catálogo” fica sozinho sob o filete duplo. Entre o título e o filtro, a faixa “Novidades” pode aparecer na home limpa. A busca, categoria, ordenação e o botão “Filtrar” compartilham a mesma linha; à direita do filtro ficam a contagem de livros e o ícone que alterna grade e lista. Na home limpa do catálogo (sem busca, categoria, página 2+ ou ordenação diferente de nome), entre o título “Catálogo” e o filtro aparece uma faixa compacta “Novidades” com os três livros mais recentes (capa menor, título e preço): no celular, carrossel com setas; no desktop, três cards lado a lado. A troca de visualização atualiza a URL na hora; ordenação e filtros vão com “Filtrar”. A grade se adapta à largura disponível, com uma coluna em 360 px e quatro na largura máxima do conteúdo. Na lista, cada linha traz capa compacta, título, categoria, estrelas quando houver e preço à direita. Cada livro apresenta capa, título, preço em reais e categoria quando disponível. Se houver avaliação, o card mostra só as estrelas da média. Livros sem estoque exibem “Esgotado”.

Catálogo e detalhe usam o mesmo componente `CapaLivro`. A imagem cadastrada aparece inteira sobre fundo neutro. Na ausência de URL ou em falha de carregamento, entra uma capa tipográfica com o título, lombada, moldura e pequeno losango. A coleção define a cor de fundo.

| Coleção | Cor da capa tipográfica |
| --- | --- |
| Ficção | Vinho `#673441` |
| Técnico | Verde-petróleo `#314d52` |
| Infantil | Terracota `#89532d` |
| Demais categorias ou sem categoria | Marrom `#674438` |

Quando há mais de uma página, a paginação mostra “‹ Anterior”, “Página X de Y” e “Próxima ›”. O controle fica desabilitado ao chegar ao respectivo limite.

## Detalhe do livro

A capa gira pela lombada ao abrir a ficha e fecha ao selecionar “Voltar ao catálogo”. Com movimento reduzido, a capa fica estática e a navegação é imediata.

O link “Voltar ao catálogo” antecede a ficha. Em tela larga, a capa fica à esquerda, o título e a sinopse no centro e a compra numa coluna à direita: preço à vista, 2x sem juros do mesmo total, retirada grátis a partir de 20 horas após a compra, estoque, quantidade e “Adicionar ao carrinho” na largura do bloco. Até 900 px, esses três blocos empilham. Abaixo vêm a descrição, os detalhes (código, categoria, preço e estoque), os livros comprados no mesmo pedido e os outros títulos ativos da mesma categoria.

A seção Avaliações é uma ficha de papel com borda superior vinho. A média aparece em serifa ao lado das estrelas. Cada comentário abre com filete duplo, nome em serifa e estrelas da nota. Quem pode avaliar escolhe a nota em cinco estrelas clicáveis, escreve o comentário e publica. Após o filete duplo aparecem preço em vinho, estoque, quantidade e “Adicionar ao carrinho”. Os preços usam `Intl.NumberFormat` em BRL. Um livro esgotado mantém o preço visível e desabilita a quantidade e o botão. A confirmação de inclusão traz o link “Ver carrinho”. Um livro inexistente oferece retorno ao catálogo e uma falha de consulta permite tentar novamente.

## Perfil

O perfil retoma a ficha de leitor do cadastro. O e-mail aparece sobre fundo de papel como campo de leitura. O nome pode ser editado e a troca de senha fica em um grupo opcional, com a faixa de 8 a 72 caracteres indicada no rótulo da nova senha.

## Meus pedidos

O título fica à esquerda, na mesma linha da busca e do botão “Buscar pedidos”. Abaixo vêm três abas: Pedidos, Comprar novamente e Ainda não enviado. A aba atual leva um filete vinho. Cada pedido ocupa uma ficha de papel claro com margem vinho, número em serifa, data, status por extenso e total em destaque. Um filete duplo abre a lista de livros. A capa fica à esquerda da ficha, centralizada na vertical e na altura do bloco do pedido. Sem imagem, entra a capa tipográfica da coleção. Cada linha reúne título, quantidade e preço unitário. No pedido entregue, a linha também traz o link “Avaliar”, que abre a seção de avaliações daquele livro. No celular, o total ocupa uma linha própria. O histórico vazio oferece um link para explorar o catálogo.

## Administração

Em livros, categorias e cupons, “Editar” usa uma etiqueta creme com filete vinho. “Desativar” aparece em bordô e ganha sublinhado ao passar o mouse ou receber foco pelo teclado. As duas ações têm altura mínima de 44 px.

O painel abre com duas fichas de papel e borda superior vinho: faturamento em serifa e a contagem de pedidos do período. Abaixo do filete duplo, a tabela dos livros mais vendidos usa nome em serifa, quantidade e valor, com cabeçalho fixo e ordenação nessas três colunas. As datas e o botão “Filtrar” ficam acima, no mesmo filtro das outras listas. Período sem venda mostra o vazio na tabela e zero nas fichas.

A gestão de pedidos usa as mesmas fichas do histórico, com identificação do cliente e quantidade de cada livro. O título fica à esquerda, na mesma linha da busca por cliente, número ou livro, do status e do botão “Buscar pedidos”. Com mais de cinco pedidos, a paginação segue o catálogo (‹ Anterior, Página X de Y, Próxima ›) e fica só abaixo da lista. As ações de atualização ficam ao pé de cada ficha. Pedidos em estado final têm essa condição indicada por texto.

A gestão de categorias segue o mesmo desenho dos livros: botão “Nova categoria” no cabeçalho, busca acima da tabela e ordenação no cabeçalho das colunas. A lista tem cabeçalho fixo, e o cadastro ou a edição abre em modal de ficha de papel. O fechar do modal é um × no mesmo botão de lombada do Salvar. Cancelar fica só sublinhado, sem borda. Na gestão de livros, a busca e o filtro de categoria ficam acima do inventário. O status do livro é Ativo, Inativo ou Esgotado quando o estoque chega a zero. Livro inativo e sem estoque mostra as duas etiquetas. O formulário usa duas colunas, com título e descrição na largura inteira.

As listas usam papel claro, nomes em serifa, divisórias tracejadas e status por extenso. Até 760 px, os formulários passam a uma coluna e cada linha da lista vira uma ficha com os rótulos junto aos valores. Editar e desativar ficam no fim da ficha.

A gestão de cupons usa vales de papel com margem vinho. Cada vale identifica o código, o status, o percentual de desconto, as datas de início e término e os usos realizados sobre o limite. O status é Ativo, Inativo ou Esgotado quando os usos atingem o limite. Um cupom inativo e esgotado mostra as duas etiquetas. Um tracejado separa esses dados das ações de edição e desativação. No celular, os vales ficam em uma coluna abaixo do formulário.

## Estados vazios

Listas vazias usam uma ficha de papel com margem vinho e mensagem em serifa. A ação aparece junto à mensagem. No histórico e no carrinho, “Explorar o catálogo” abre a estante. Quando uma busca ou categoria não retorna livros, “Limpar filtros” recupera o catálogo completo. O carrinho aproveita a própria ficha do recibo.

## Acessibilidade

- Um `h1` por página.
- HTML semântico.
- `label` visível em todo campo. Placeholder não substitui o rótulo.
- Botão com texto. Sem botão só de ícone.
- `:focus-visible` com contorno. Não remover o outline sem outro indicador.
- Tela que chama a API tem carregando, erro e vazio.
- Em tela estreita, a linha do carrinho vira bloco empilhado, não tabela com rolagem horizontal obrigatória.

Catálogo, detalhe e carrinho precisam continuar usáveis em 360px.
