export default function CabecalhoOrdenavel({ rotulo, direcao, onClick }) {
  const ariaSort =
    direcao === "asc" ? "ascending" : direcao === "desc" ? "descending" : "none";

  return (
    <th scope="col" aria-sort={ariaSort}>
      <button type="button" className="th-ordenar" onClick={onClick}>
        {rotulo}
        {direcao === "asc" ? <span aria-hidden="true"> ↑</span> : null}
        {direcao === "desc" ? <span aria-hidden="true"> ↓</span> : null}
      </button>
    </th>
  );
}