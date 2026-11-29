import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import AvaliacoesLivro from "../components/AvaliacoesLivro.jsx";
import CardProduto from "../components/CardProduto.jsx";
import CapaLivro from "../components/CapaLivro.jsx";
import Aviso from "../components/Aviso.jsx";
import { formatarPreco } from "../components/CardProduto.jsx";

function parcelaEmDuas(preco) {
  const centavos = Math.round(Number(preco) * 100);
  return Math.ceil(centavos / 2) / 100;
}
import EstadoTela from "../components/EstadoTela.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function ProdutoDetalhePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const livroRef = useRef(null);
  const { id } = useParams();
  const { token } = useAuth();
  const { adicionar } = useCart();
  const [produto, setProduto] = useState(null);
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");
  const [quantidade, setQuantidade] = useState(1);
  const [aviso, setAviso] = useState(null);

  const carregar = useCallback((silencioso = false) => {
    if (!silencioso) {
      setEstado("carregando");
      setAviso(null);
    }
    api(`/produtos/${id}`, { token })
      .then((dados) => {
        setProduto(dados);
        setEstado("pronto");
      })
      .catch((erro) => {
        if (erro.status === 404) {
          setEstado("nao-encontrado");
        } else {
          setMensagemErro(erro.message);
          setEstado("erro");
        }
      });
  }, [id, token]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    if (estado !== "pronto" || location.hash !== "#avaliacoes") return;
    document.getElementById("avaliacoes")?.scrollIntoView({ block: "start" });
  }, [estado, location.hash]);

  if (estado === "nao-encontrado") {
    return (
      <>
        <h1>Livro não encontrado</h1>
        <p>
          <Link to="/">Voltar ao catálogo</Link>
        </p>
      </>
    );
  }

  if (estado === "carregando") {
    return (
      <EstadoTela estado="carregando" />
    );
  }

  if (estado === "erro") {
    return (
      <EstadoTela
        estado="erro"
        mensagem={mensagemErro}
        onTentarNovamente={carregar}
      />
    );
  }

  const esgotado = produto.estoque <= 0;

  async function aoVoltar(evento) {
    if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const livro = livroRef.current;
    if (!livro) return;
    evento.preventDefault();
    if (livro.dataset.fechando) return;
    livro.dataset.fechando = "true";

    const movimentos = livro.getAnimations({ subtree: true });
    await Promise.allSettled(movimentos.map((movimento) => movimento.finished));
    if (livro.isConnected) navigate("/");
  }

  function aoAdicionar(evento) {
    evento.preventDefault();
    setAviso(null);
    const qtd = parseInt(String(quantidade), 10);
    const resultado = adicionar(produto, qtd);
    if (resultado.ok) {
      setAviso({ tipo: "sucesso", texto: "Adicionado ao carrinho." });
    } else if (resultado.motivo === "estoque") {
      setAviso({
        tipo: "erro",
        texto: `Há ${produto.estoque} em estoque. A quantidade pedida é maior.`,
      });
    }
  }

  return (
    <article className="detalhe-produto">
      <Link className="detalhe-voltar" to="/" onClick={aoVoltar}>‹ Voltar ao catálogo</Link>
      <div className="detalhe-corpo">
        <div className="livro-animado" ref={livroRef}>
          <CapaLivro produto={produto} />
        </div>
        <div className="detalhe-info">
          {produto.categoria && <p className="detalhe-categoria">{produto.categoria.nome}</p>}
          <h1>{produto.nome}</h1>
          <p className="detalhe-sinopse">{produto.descricao}</p>
          <dl className="detalhe-ficha">
            <dt>Código do livro</dt><dd>{produto.id}</dd>
          </dl>
        </div>
        <form className="caixa-compra" onSubmit={aoAdicionar}>
          <p className="detalhe-preco">{formatarPreco(produto.preco)} <small>à vista</small></p>
          <p className="compra-parcela">
            ou em até 2x de {formatarPreco(parcelaEmDuas(produto.preco))} sem juros
          </p>
          <p className="compra-retirada">Retirada grátis a partir de 20 horas após a compra.</p>
          <p className="detalhe-estoque">
            {esgotado ? "Esgotado" : `Em estoque: ${produto.estoque}`}
          </p>
          <div className="detalhe-carrinho">
            <div className="campo campo-quantidade">
              <label htmlFor="quantidade-produto">Quantidade</label>
              <input
                id="quantidade-produto"
                type="number"
                className="campo-input"
                required
                min={1}
                max={produto.estoque}
                value={quantidade}
                disabled={esgotado}
                onChange={(e) => {
                  e.target.setCustomValidity("");
                  setQuantidade(e.target.value);
                }}
                onInvalid={(e) => {
                  const campo = e.target;
                  if (campo.validity.rangeOverflow) {
                    campo.setCustomValidity(
                      `Há ${produto.estoque} em estoque. A quantidade pedida é maior.`,
                    );
                  } else if (campo.validity.rangeUnderflow || campo.validity.valueMissing) {
                    campo.setCustomValidity("Informe uma quantidade de pelo menos 1.");
                  }
                }}
              />
            </div>
            <button type="submit" className="botao" disabled={esgotado}>
              Adicionar ao carrinho
            </button>
          </div>
          {aviso ? (
            <Aviso tipo={aviso.tipo}>
              {aviso.texto}
              {aviso.tipo === "sucesso" ? (
                <>
                  {" "}
                  <Link to="/carrinho">Ver carrinho</Link>
                </>
              ) : null}
            </Aviso>
          ) : null}
        </form>
      </div>
      <section className="detalhe-secao">
        <h2>Frequentemente comprados juntos</h2>
        {produto.comprados_juntos?.length ? (
          <div className="grade-catalogo detalhe-vitrine">
            {produto.comprados_juntos.map((item) => (
              <CardProduto key={item.id} produto={item} />
            ))}
          </div>
        ) : (
          <p className="detalhe-vazio">Nenhum outro livro foi comprado junto com este ainda.</p>
        )}
      </section>
      <section className="detalhe-secao">
        <h2>Livros relacionados</h2>
        {produto.relacionados?.length ? (
          <div className="grade-catalogo detalhe-vitrine">
            {produto.relacionados.map((item) => (
              <CardProduto key={item.id} produto={item} />
            ))}
          </div>
        ) : (
          <p className="detalhe-vazio">Não há outro livro ativo nesta categoria.</p>
        )}
      </section>
      <AvaliacoesLivro produto={produto} onAtualizar={() => carregar(true)} />
    </article>
  );
}