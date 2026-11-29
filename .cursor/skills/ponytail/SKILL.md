---
name: ponytail
description: >-
  Revisar um recorte da Página & Tinta para remover duplicação, código morto ou
  abstração desnecessária. Usar em correção ou modificação de tela (antes ou
  depois do patch, só naquela tela), em varredura pedida pelo usuário, ou quando
  a triagem de bug mostrar complexidade ligada à causa ou ao patch.
---

# Ponytail — Página & Tinta

Adaptação local do [Ponytail](https://github.com/DietrichGebert/ponytail).
A [referência original](references/ponytail-upstream.md) foi baixada do
[commit ebd8654](https://github.com/DietrichGebert/ponytail/tree/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10)
com a [licença MIT](references/LICENSE).
Este arquivo define o acionamento e o fluxo na loja.

1. Delimite página, fluxo ou diff. Trate varredura como revisão de leitura.
2. Rastreie consumidores, contratos e fluxos irmãos antes de propor remoção.
   Cheque se trechos parecidos realmente aplicam a mesma regra, inclusive
   filtro, paginação, ordenação, permissão (cliente ou admin), preço no
   servidor, estoque, cupom e erro `{ "codigo", "mensagem" }`.
3. Prefira código canônico existente. Identifique remoção ou reaproveitamento
   concreto. Preserve validação, segurança, acessibilidade e comportamento.
4. Entregue poucas sugestões com arquivo e linha, evidência, comportamento a
   preservar e como validar. Se nenhum corte seguro aparecer, diga isso.

Exemplo: catálogo e detalhe repetem preço ou estado vazio. Só recomende
reaproveitar o componente se os dois caminhos aplicarem as mesmas regras. Se a
diferença for intencional, preserve-a. Visitante no Context e logado no
`sessionStorage` não viram a mesma gravação.

Com edição autorizada, mantenha o menor diff completo. Aplique conflito (parar
se houver dois caminhos), preço e total no servidor, carrinho sem tabela
`carrinho_item` e a identidade visual. Em triagem de bug, simplificação de
regra viva fora da causa fica como sugestão.

## Correção ou modificação de tela

Ao corrigir ou alterar uma tela (`frontend/src/pages/`, componente, context,
router ou service do mesmo fluxo), rodar esta skill nesse recorte. Vale antes
do patch funcional ou depois dele. Não abrir outras telas.

1. Procurar código sem consumidor, wrapper que só repassa a chamada e cópia de
   estado que ninguém lê.
2. Remover só com consumidor vazio, ou wrapper literal cujo caminho ativo já
   existe, e com o mesmo contrato: filtro, paginação, ordenação, permissão,
   validação, preço calculado no servidor e erro.
3. Contrato diferente fica no relatório. Não unificar.
4. Se remover código e a API local estiver no ar, gravar a saída do endpoint
   ativo antes e depois. Status e JSON iguais.
5. Nenhum corte seguro: dizer isso e seguir a correção pedida.
