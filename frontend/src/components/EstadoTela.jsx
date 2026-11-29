import { useEffect } from "react";

export default function EstadoTela({ estado, mensagem, fraseVazio, acaoVazio, onTentarNovamente, children }) {
  useEffect(() => {
    const principal = document.querySelector("main");
    if (!principal) return undefined;
    if (estado === "carregando") {
      principal.setAttribute("aria-busy", "true");
    } else {
      principal.removeAttribute("aria-busy");
    }
    return () => principal.removeAttribute("aria-busy");
  }, [estado]);

  if (estado === "carregando") {
    return (
      <p className="estado-tela" aria-busy="true">
        Carregando…
      </p>
    );
  }
  if (estado === "erro") {
    return (
      <div className="estado-tela">
        <p className="estado-erro">{mensagem}</p>
        {onTentarNovamente ? (
          <button type="button" className="botao" onClick={onTentarNovamente}>
            Tentar de novo
          </button>
        ) : null}
      </div>
    );
  }
  if (estado === "vazio") {
    return (
      <div className="estado-vazio">
        <p>{fraseVazio}</p>
        {acaoVazio}
      </div>
    );
  }
  return children;
}