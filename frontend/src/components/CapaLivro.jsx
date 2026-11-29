import { useState } from "react";

export default function CapaLivro({ produto, tamanho }) {
  const [imagemComErro, setImagemComErro] = useState(null);
  const classes = ["livro-vitrine"];
  if (tamanho === "mini") classes.push("livro-vitrine-mini");
  if (tamanho === "lista") classes.push("livro-vitrine-lista");
  const classe = classes.join(" ");

  return (
    <div className={classe}>
      {produto.imagem_url && produto.imagem_url !== imagemComErro ? (
        <img
          src={produto.imagem_url}
          alt={tamanho === "mini" || tamanho === "lista" ? "" : produto.nome}
          onError={() => setImagemComErro(produto.imagem_url)}
          className="livro-capa"
        />
      ) : (
        <div className="livro-capa-tipografica" data-categoria={produto.categoria?.nome} aria-hidden="true">
          {produto.nome}
        </div>
      )}
    </div>
  );
}
