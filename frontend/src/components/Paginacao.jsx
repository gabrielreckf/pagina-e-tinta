export default function Paginacao({ pagina, porPagina, total, onMudarPagina, rotulo = "Paginação do catálogo" }) {
  if (total <= porPagina) {
    return null;
  }

  const totalPaginas = Math.ceil(total / porPagina);
  const temAnterior = pagina > 1;
  const temProxima = pagina < totalPaginas;

  return (
    <nav className="paginacao" aria-label={rotulo}>
      <button
        type="button"
        className="botao botao-secundario"
        disabled={!temAnterior}
        onClick={() => onMudarPagina(pagina - 1)}
      >
        <span aria-hidden="true">‹</span> Anterior
      </button>
      <span className="paginacao-atual">
        Página {pagina} de {totalPaginas}
      </span>
      <button
        type="button"
        className="botao botao-secundario"
        disabled={!temProxima}
        onClick={() => onMudarPagina(pagina + 1)}
      >
        Próxima <span aria-hidden="true">›</span>
      </button>
    </nav>
  );
}