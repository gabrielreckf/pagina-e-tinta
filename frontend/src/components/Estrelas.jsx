export default function Estrelas({ nota, rotulo, tamanho = "media" }) {
  const valor = Math.max(0, Math.min(5, Number(nota) || 0));
  const preenchimento = (valor / 5) * 100;

  return (
    <p className={`estrelas estrelas-${tamanho}`}>
      <span className="estrelas-faixa" style={{ "--preenchimento": `${preenchimento}%` }}>
        <span className="estrelas-base" aria-hidden="true">★★★★★</span>
        <span className="estrelas-cheias" aria-hidden="true">★★★★★</span>
      </span>
      <span className="sr-only">{rotulo}</span>
    </p>
  );
}
