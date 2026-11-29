# DEC-2026-11-24-capa-arquivo

## Contexto

O guia trata upload de imagem como ponto extra. O cadastro do livro já aceitava `imagem_url`. Na edição, o responsável pelo trabalho pediu a opção de adicionar a imagem do arquivo.

## Opções

1. Manter só o campo de URL.
2. Enviar o arquivo para a API, gravar em disco e guardar a URL no livro.

## Decisão

Opção 2. `POST /produtos/capas` recebe JPG, PNG ou WebP até 2 MB e devolve `imagem_url`. O livro só grava essa URL no salvar de `POST /produtos` ou `PUT /produtos/{id}`.

## Consequência

Arquivos ficam em `backend/uploads/capas` e são servidos em `/uploads/capas`. Não entram no Git. Contrato em [`../padrao/03-api.md`](../padrao/03-api.md).
