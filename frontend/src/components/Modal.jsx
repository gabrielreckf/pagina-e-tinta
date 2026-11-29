import { useEffect, useRef } from "react";

export default function Modal({ aberto, titulo, tituloId, onFechar, children }) {
  const dialogoRef = useRef(null);
  const rotuloId = tituloId || "modal-titulo";

  useEffect(() => {
    const el = dialogoRef.current;
    if (!el) return;
    if (aberto && !el.open) {
      el.showModal();
    }
    if (!aberto && el.open) {
      el.close();
    }
  }, [aberto]);

  useEffect(() => {
    const el = dialogoRef.current;
    if (!el) return;
    function aoCancelar(evento) {
      evento.preventDefault();
      onFechar();
    }
    el.addEventListener("cancel", aoCancelar);
    return () => el.removeEventListener("cancel", aoCancelar);
  }, [onFechar]);

  return (
    <dialog ref={dialogoRef} className="modal-papel" aria-labelledby={rotuloId}>
      <div className="modal-papel-conteudo">
        <header className="modal-papel-cabecalho">
          <h2 id={rotuloId} className="modal-papel-titulo">
            {titulo}
          </h2>
          <button type="button" className="modal-papel-fechar" onClick={onFechar} aria-label="Fechar">
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className="modal-papel-corpo">{children}</div>
      </div>
    </dialog>
  );
}