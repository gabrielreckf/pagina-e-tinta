import { useState } from "react";
import CardProduto from "./CardProduto.jsx";

export default function CarrosselNovidades({ produtos }) {
  const [indice, setIndice] = useState(0);

  if (!produtos?.length) {
    return null;
  }

  const total = produtos.length;
  const mostrarNav = total > 1;

  function anterior() {
    setIndice((atual) => (atual - 1 + total) % total);
  }

  function proximo() {
    setIndice((atual) => (atual + 1) % total);
  }

  return (
    <section
      className="carrossel-novidades"
      aria-roledescription="carrossel"
      aria-label="Novidades"
    >
      <div className="carrossel-novidades-topo">
        <h2 className="carrossel-novidades-titulo">Novidades</h2>
        {mostrarNav ? (
          <div className="carrossel-novidades-nav">
            <button
              type="button"
              className="carrossel-novidades-seta"
              onClick={anterior}
              aria-label="Livro anterior"
            >
              ‹
            </button>
            <span className="carrossel-novidades-indicador" aria-live="polite">
              {indice + 1}/{total}
            </span>
            <button
              type="button"
              className="carrossel-novidades-seta"
              onClick={proximo}
              aria-label="Próximo livro"
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
      <div className="carrossel-novidades-vista">
        <div
          className="carrossel-novidades-trilho"
          style={{ transform: `translateX(-${indice * 100}%)` }}
        >
          {produtos.map((produto) => (
            <div key={produto.id} className="carrossel-novidades-slide">
              <CardProduto produto={produto} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}