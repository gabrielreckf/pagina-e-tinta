import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import Aviso from "../components/Aviso.jsx";
import { formatarPreco } from "../components/CardProduto.jsx";
import EstadoTela from "../components/EstadoTela.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function CarrinhoPage() {
  const { itens, alterarQuantidade, remover, totalEstimado, limpar } = useCart();
  const { usuario, token } = useAuth();
  const navigate = useNavigate();
  const [avisoSucesso, setAvisoSucesso] = useState(false);
  const [avisoEstoque, setAvisoEstoque] = useState("");
  const [erroPedido, setErroPedido] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [codigoCupom, setCodigoCupom] = useState("");
  const [resumoCupom, setResumoCupom] = useState(null);
  const [erroCupom, setErroCupom] = useState("");
  const [consultandoCupom, setConsultandoCupom] = useState(false);
  const assinaturaItens = itens
    .map((item) => `${item.produto_id}:${item.quantidade}`)
    .join(",");

  function limparResumoCupom() {
    setResumoCupom(null);
  }

  useEffect(() => {
    setResumoCupom(null);
  }, [assinaturaItens]);

  if (itens.length === 0) {
    return (
      <section className="recibo recibo-vazio">
        <h1>{avisoSucesso ? "Pedido realizado" : "Carrinho"}</h1>
        {avisoSucesso ? (
          <>
            <Aviso tipo="sucesso">Seu pedido está aguardando pagamento.</Aviso>
            <Link className="botao" to="/meus-pedidos">Ver meus pedidos</Link>
          </>
        ) : (
          <EstadoTela
            estado="vazio"
            fraseVazio="Seu carrinho está vazio."
            acaoVazio={<Link className="botao" to="/">Explorar o catálogo</Link>}
          />
        )}
      </section>
    );
  }

  function aoAlterarQtd(produtoId, valor) {
    const qtd = parseInt(valor, 10);
    if (Number.isNaN(qtd) || qtd < 0) return;
    const item = itens.find((atual) => atual.produto_id === produtoId);
    const alterou = alterarQuantidade(produtoId, qtd);
    if (!alterou && qtd > 0 && item) {
      setAvisoEstoque(`Há ${item.estoque} em estoque. A quantidade pedida é maior.`);
    } else {
      setAvisoEstoque("");
    }
  }

  async function aplicarCupom() {
    setErroCupom("");
    setResumoCupom(null);
    const codigo = codigoCupom.trim();
    if (!codigo) {
      setErroCupom("Informe o código do cupom.");
      return;
    }
    setConsultandoCupom(true);
    try {
      const dados = await api("/cupons/consultar", {
        method: "POST",
        body: {
          cupom_codigo: codigo,
          itens: itens.map((item) => ({
            produto_id: item.produto_id,
            quantidade: item.quantidade,
          })),
        },
      });
      setResumoCupom(dados);
    } catch (erro) {
      setErroCupom(erro.message || "Não foi possível aplicar o cupom.");
    } finally {
      setConsultandoCupom(false);
    }
  }

  async function aoFecharPedido() {
    setAvisoSucesso(false);
    setErroPedido("");
    if (!usuario) {
      navigate("/login", { state: { from: "/carrinho" } });
      return;
    }
    setEnviando(true);
    try {
      await api("/pedidos", {
        method: "POST",
        body: {
          itens: itens.map((item) => ({
            produto_id: item.produto_id,
            quantidade: item.quantidade,
          })),
          cupom_codigo: codigoCupom.trim() || null,
        },
        token,
      });
      setAvisoSucesso(true);
      limpar();
    } catch (erro) {
      setErroPedido(erro.message || "Não foi possível fechar o pedido.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="recibo">
      <h1>Carrinho</h1>
      {avisoEstoque ? <Aviso tipo="erro">{avisoEstoque}</Aviso> : null}
      {erroPedido ? <Aviso tipo="erro">{erroPedido}</Aviso> : null}
      <div className="recibo-colunas" aria-hidden="true">
        <span>Livro</span><span>Preço unitário</span><span>Quantidade</span><span>Subtotal</span>
      </div>
      <ul className="lista-carrinho">
        {itens.map((item) => (
          <li key={item.produto_id} className="linha-carrinho">
            <div className="linha-carrinho-nome">
              <Link to={`/produtos/${item.produto_id}`}>{item.nome}</Link>
            </div>
            <div className="linha-carrinho-preco">
              <span className="rotulo-movel">Preço unitário</span>
              {formatarPreco(item.preco)}
            </div>
            <div className="linha-carrinho-qtd">
              <label htmlFor={`qtd-${item.produto_id}`} className="rotulo-movel">
                Quantidade
              </label>
              <input
                id={`qtd-${item.produto_id}`}
                type="number"
                aria-label={`Quantidade de ${item.nome}`}
                disabled={enviando}
                className="campo-input campo-input-pequeno"
                min={0}
                max={item.estoque}
                value={item.quantidade}
                onChange={(e) => {
                  e.target.setCustomValidity("");
                  aoAlterarQtd(item.produto_id, e.target.value);
                }}
                onInvalid={(e) => {
                  const campo = e.target;
                  if (campo.validity.rangeOverflow) {
                    campo.setCustomValidity(
                      `Há ${item.estoque} em estoque. A quantidade pedida é maior.`,
                    );
                  }
                }}
              />
            </div>
            <div className="linha-carrinho-subtotal">
              <span className="rotulo-movel">Subtotal</span>
              {formatarPreco(item.preco * item.quantidade)}
            </div>
            <button
              type="button"
              className="link-botao linha-carrinho-remover"
              disabled={enviando}
              aria-label={`Remover ${item.nome}`}
              onClick={() => remover(item.produto_id)}
            >
              Remover
            </button>
          </li>
        ))}
      </ul>
      <div className="recibo-cupom">
        <div className="campo">
          <label htmlFor="cupom-codigo">Cupom</label>
          <input
            id="cupom-codigo"
            className="campo-input"
            value={codigoCupom}
            maxLength={30}
            autoComplete="off"
            disabled={enviando}
            onChange={(evento) => {
              setCodigoCupom(evento.target.value.toUpperCase());
              limparResumoCupom();
              setErroCupom("");
            }}
          />
        </div>
        <button
          type="button"
          className="link-botao recibo-cupom-aplicar"
          disabled={enviando || consultandoCupom}
          onClick={aplicarCupom}
        >
          {consultandoCupom ? "Conferindo..." : "Aplicar cupom"}
        </button>
        {erroCupom ? <Aviso tipo="erro">{erroCupom}</Aviso> : null}
        {resumoCupom ? (
          <p className="cupom-resumo">
            Desconto {resumoCupom.codigo}{" "}
            <strong>{formatarPreco(resumoCupom.valor_desconto)}</strong>
          </p>
        ) : null}
      </div>
      <div className="recibo-fecho">
        <p className="carrinho-total">
          Total estimado{" "}
          <strong>
            {formatarPreco(resumoCupom ? resumoCupom.valor_total : totalEstimado)}
          </strong>
        </p>
        <button type="button" className="botao" onClick={aoFecharPedido} disabled={enviando}>
          {enviando ? "Fechando pedido…" : "Fechar pedido"}
        </button>
      </div>
    </section>
  );
}
