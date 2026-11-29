export default function StatusEtiqueta({ ativo, esgotado }) {
  const etiquetas = [];
  if (!ativo) etiquetas.push({ classe: "badge-inativo", texto: "Inativo" });
  if (esgotado) etiquetas.push({ classe: "badge-esgotado", texto: "Esgotado" });
  if (ativo && !esgotado) etiquetas.push({ classe: "badge-ativo", texto: "Ativo" });

  return (
    <span className="status-grupo">
      {etiquetas.map((item) => (
        <span key={item.texto} className={item.classe}>
          {item.texto}
        </span>
      ))}
    </span>
  );
}