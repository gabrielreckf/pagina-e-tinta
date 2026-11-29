import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api/client.js";
import Aviso from "./Aviso.jsx";
import Estrelas from "./Estrelas.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
});

function formatarNota(nota) {
  return Number(nota).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

export default function AvaliacoesLivro({ produto, onAtualizar }) {
  const { token, usuario } = useAuth();
  const location = useLocation();
  const [nota, setNota] = useState(0);
  const [notaSobre, setNotaSobre] = useState(0);
  const [comentario, setComentario] = useState("");
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const total = produto.total_avaliacoes ?? 0;

  async function publicar(evento) {
    evento.preventDefault();
    const proximos = {};
    if (nota < 1) proximos.nota = "Escolha uma nota de 1 a 5.";
    const texto = comentario.trim();
    if (!texto) proximos.comentario = "Escreva um comentário.";
    else if (texto.length > 500) proximos.comentario = "Comentário muito longo.";
    setErros(proximos);
    if (Object.keys(proximos).length > 0) return;
    setEnviando(true);
    setAviso(null);
    try {
      await api(`/produtos/${produto.id}/avaliacoes`, {
        method: "POST",
        token,
        body: { nota, comentario: texto },
      });
      setNota(0);
      setComentario("");
      setAviso({ tipo: "sucesso", texto: "Avaliação publicada." });
      onAtualizar();
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível publicar a avaliação.",
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="avaliacoes-livro" id="avaliacoes">
      <h2>Avaliações</h2>
      {total > 0 ? (
        <div className="avaliacoes-resumo">
          <p className="avaliacoes-media">{formatarNota(produto.media_nota)}</p>
          <Estrelas
            nota={produto.media_nota}
            tamanho="grande"
            rotulo={`${formatarNota(produto.media_nota)} de 5`}
          />
          <p className="avaliacoes-contagem">
            {total} {total === 1 ? "avaliação" : "avaliações"}
          </p>
        </div>
      ) : (
        <div className="estado-vazio"><p>Nenhuma avaliação ainda.</p></div>
      )}

      {produto.pode_avaliar ? (
        <form className="form-avaliacao" onSubmit={publicar}>
          <fieldset
            className="seletor-estrelas"
            onMouseLeave={() => setNotaSobre(0)}
          >
            <legend>Sua nota</legend>
            <div className="seletor-estrelas-fila">
              {[1, 2, 3, 4, 5].map((valor) => {
                const acesa = valor <= (notaSobre || nota);
                return (
                  <label
                    key={valor}
                    className={acesa ? "estrela-opcao estrela-acesa" : "estrela-opcao"}
                    onMouseEnter={() => setNotaSobre(valor)}
                  >
                    <input
                      type="radio"
                      name="nota"
                      value={valor}
                      checked={nota === valor}
                      onChange={() => setNota(valor)}
                    />
                    <span className="sr-only">{valor} de 5</span>
                    <span aria-hidden="true">★</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          {erros.nota ? <p className="campo-erro">{erros.nota}</p> : null}
          <div className="campo">
            <label htmlFor="avaliacao-comentario">Comentário</label>
            <textarea
              id="avaliacao-comentario"
              className="campo-input"
              rows={4}
              maxLength={500}
              value={comentario}
              onChange={(evento) => setComentario(evento.target.value)}
            />
            {erros.comentario ? <p className="campo-erro">{erros.comentario}</p> : null}
          </div>
          <button type="submit" className="botao" disabled={enviando}>
            {enviando ? "Publicando..." : "Publicar avaliação"}
          </button>
        </form>
      ) : null}

      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

      {!usuario ? (
        <p>
          <Link to="/login" state={{ from: location.pathname }}>
            Entre
          </Link>{" "}
          para avaliar um livro que você já recebeu.
        </p>
      ) : null}
      {usuario && produto.ja_avaliou ? <p>Você já avaliou este livro.</p> : null}
      {usuario && !produto.pode_avaliar && !produto.ja_avaliou ? (
        <p>A avaliação abre depois que o pedido é entregue.</p>
      ) : null}

      {total > 0 ? (
        <ul className="lista-avaliacoes">
          {produto.avaliacoes.map((item) => (
            <li key={item.id}>
              <Estrelas nota={item.nota} rotulo={`${item.nota} de 5`} />
              <p className="avaliacao-meta">
                {item.autor_nome} · {formatadorData.format(new Date(item.criado_em))}
              </p>
              <p>{item.comentario}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
