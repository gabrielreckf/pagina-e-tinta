import CapaLivro from "./CapaLivro.jsx";
import Estrelas from "./Estrelas.jsx";
import { Link } from "react-router-dom";

const formatador = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarPreco(valor) {
  const numero = typeof valor === "number" ? valor : parseFloat(valor);
  return formatador.format(numero);
}

export default function CardProduto({ produto, modo = "grade" }) {
  const esgotado = produto.estoque <= 0;
  const estrelas =
    produto.total_avaliacoes > 0 ? (
      <Estrelas
        nota={produto.media_nota}
        rotulo={`${Number(produto.media_nota).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} de 5, ${produto.total_avaliacoes} avaliações`}
      />
    ) : null;

  if (modo === "lista") {
    return (
      <article className="card-produto card-produto-lista">
        <Link to={`/produtos/${produto.id}`} className="card-produto-lista-link">
          <CapaLivro produto={produto} tamanho="lista" />
          <div className="card-produto-lista-corpo">
            <h2 className="card-produto-titulo">{produto.nome}</h2>
            {produto.categoria ? (
              <p className="card-produto-categoria">{produto.categoria.nome}</p>
            ) : null}
            {estrelas}
            {esgotado ? <p className="card-produto-esgotado">Esgotado</p> : null}
          </div>
          <p className="card-produto-preco card-produto-lista-preco">{formatarPreco(produto.preco)}</p>
        </Link>
      </article>
    );
  }

  return (
    <article className="card-produto">
      <Link to={`/produtos/${produto.id}`} className="card-produto-link">
        <CapaLivro produto={produto} />
        <h2 className="card-produto-titulo">{produto.nome}</h2>
        <p className="card-produto-preco">{formatarPreco(produto.preco)}</p>
        {estrelas}
        {produto.categoria ? (
          <p className="card-produto-categoria">{produto.categoria.nome}</p>
        ) : null}
        {esgotado ? <p className="card-produto-esgotado">Esgotado</p> : null}
      </Link>
    </article>
  );
}