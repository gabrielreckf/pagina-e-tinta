# DEC-2026-11-24-cupom-percentual

## Contexto

O guia pede cupom com validade e limite de uso, sem dizer se o desconto é percentual ou um valor fixo.

## Opções

1. Percentual sobre o total dos itens.
2. Valor fixo em reais, limitado ao total do pedido.

## Decisão

Opção 1. O código vai em `POST /pedidos` e o servidor calcula o abatimento. `POST /cupons/consultar` só mostra a prévia e não gasta uso. Cada pedido fechado soma um uso. Cancelar antes do envio devolve o uso.

## Consequência

Tabela `cupom` na migration `002_cupom`. O pedido guarda `cupom_id` e `valor_desconto`. O preço de cada item não muda.
