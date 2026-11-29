export const ROTULOS_STATUS = {
  aguardando_pagamento: "Aguardando pagamento",
  pago: "Pago",
  enviado: "Enviado",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

export default function BadgeStatus({ status }) {
  const texto = ROTULOS_STATUS[status] ?? status;
  return (
    <span className={`badge-status badge-status-${status}`}>{texto}</span>
  );
}