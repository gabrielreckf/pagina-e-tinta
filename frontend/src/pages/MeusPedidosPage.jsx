import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import BadgeStatus, { ROTULOS_STATUS } from "../components/BadgeStatus.jsx";
import CapaLivro from "../components/CapaLivro.jsx";
import { formatarPreco } from "../components/CardProduto.jsx";
import EstadoTela from "../components/EstadoTela.jsx";
import { formatarData } from "../components/formatarData.js";
import { useAuth } from "../context/AuthContext.jsx";

const ABAS = [
  { id: "pedidos", rotulo: "Pedidos" },
  { id: "comprar", rotulo: "Compre novamente" },
  { id: "nao-enviado", rotulo: "Ainda não enviado" },
];

function pedidoCombina(pedido, termo) {
  if (!termo) return true;
  const alvo = termo.toLowerCase();
  if (String(pedido.id).includes(alvo)) return true;
  if ((ROTULOS_STATUS[pedido.status] || "").toLowerCase().includes(alvo)) return true;
  return pedido.itens.some((item) => item.nome.toLowerCase().includes(alvo));
}

export default function MeusPedidosPage() {
  const { token } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");
  const [aba, setAba] = useState("pedidos");
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");

  const carregar = useCallback(async () => {
    setEstado("carregando");
    try {
      const dados = await api("/pedidos/meus", { token });
      setPedidos(dados);
      setEstado(dados.length === 0 ? "vazio" : "pronto");
    } catch (erro) {
      setMensagemErro(erro.message || "Não foi possível carregar os pedidos.");
      setEstado("erro");
    }
  }, [token]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const termo = buscaAplicada.trim().toLowerCase();

  const pedidosVisiveis = useMemo(() => {
    return pedidos.filter((pedido) => {
      if (!pedidoCombina(pedido, termo)) return false;
      if (aba === "nao-enviado") {
        return pedido.status === "aguardando_pagamento" || pedido.status === "pago";
      }
      return true;
    });
  }, [pedidos, termo, aba]);

  const comprarNovamente = useMemo(() => {
    const vistos = new Set();
    const livros = [];
    for (const pedido of pedidos) {
      for (const item of pedido.itens) {
        if (vistos.has(item.produto_id)) continue;
        if (termo && !item.nome.toLowerCase().includes(termo) && !String(pedido.id).includes(termo)) {
          continue;
        }
        vistos.add(item.produto_id);
        livros.push(item);
      }
    }
    return livros;
  }, [pedidos, termo]);

  function aoBuscar(evento) {
    evento.preventDefault();
    setBuscaAplicada(busca.trim());
  }

  return (
    <section className="registro-pedidos">
      <div className="pedidos-topo">
      <h1>Meus pedidos</h1>
      {estado === "carregando" || estado === "erro" ? null : (
      <form className="pedidos-busca" onSubmit={aoBuscar}>
        <label className="sr-only" htmlFor="busca-pedidos">Pesquisar todos os pedidos</label>
        <input
          id="busca-pedidos"
          type="search"
          className="campo-input"
          placeholder="Pesquisar todos os pedidos"
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
        />
        <button type="submit" className="botao">Buscar pedidos</button>
      </form>
      )}
      </div>
      {estado === "carregando" || estado === "erro" ? (
        <EstadoTela
          estado={estado}
          mensagem={mensagemErro}
          onTentarNovamente={carregar}
        />
      ) : (
        <>
      <div className="pedidos-abas" role="tablist" aria-label="Recortes dos pedidos">
        {ABAS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={aba === item.id}
            onClick={() => setAba(item.id)}
          >
            {item.rotulo}
          </button>
        ))}
      </div>
      {aba === "comprar" ? (
        comprarNovamente.length === 0 ? (
          <EstadoTela estado="vazio" fraseVazio="Nenhum livro para comprar novamente." />
        ) : (
          <ul className="lista-comprar-novamente">
            {comprarNovamente.map((item) => (
              <li key={item.produto_id}>
                <CapaLivro
                  tamanho="mini"
                  produto={{
                    nome: item.nome,
                    imagem_url: item.imagem_url,
                    categoria: item.categoria_nome ? { nome: item.categoria_nome } : null,
                  }}
                />
                <span className="pedido-item-nome">{item.nome}</span>
                <Link className="botao" to={`/produtos/${item.produto_id}`}>
                  Comprar novamente
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : pedidos.length === 0 ? (
        <EstadoTela
          estado="vazio"
          fraseVazio="Você ainda não fez pedidos."
          acaoVazio={<Link className="botao" to="/">Explorar o catálogo</Link>}
        />
      ) : pedidosVisiveis.length === 0 ? (
        <EstadoTela estado="vazio" fraseVazio="Nenhum pedido encontrado." />
      ) : (
        <ul className="lista-pedidos">
          {pedidosVisiveis.map((pedido) => (
            <li key={pedido.id} className="cartao-pedido pedido-ficha">
              <div className="pedido-capas">
                {pedido.itens.map((item) => (
                  <CapaLivro
                    key={item.id}
                    tamanho="mini"
                    produto={{
                      nome: item.nome,
                      imagem_url: item.imagem_url,
                      categoria: item.categoria_nome ? { nome: item.categoria_nome } : null,
                    }}
                  />
                ))}
              </div>
              <div className="pedido-miolo">
              <div className="pedido-cabecalho">
                <h2>Pedido #{pedido.id}</h2>
                <p className="pedido-data">{formatarData(pedido.criado_em)}</p>
                <BadgeStatus status={pedido.status} />
                {Number(pedido.valor_desconto) > 0 ? (
                  <p>
                    Cupom {pedido.cupom_codigo}: desconto de {formatarPreco(pedido.valor_desconto)}
                  </p>
                ) : null}
                <p className="pedido-total">
                  Total: {formatarPreco(pedido.valor_total)}
                </p>
              </div>
              <ul className="pedido-itens">
                {pedido.itens.map((item) => (
                  <li key={item.id}>
                    <span className="pedido-item-nome">{item.nome}</span>
                    <span>{item.quantidade} × {formatarPreco(item.preco_unitario)}</span>
                    {pedido.status === "entregue" ? (
                      <Link
                        className="pedido-avaliar"
                        to={`/produtos/${item.produto_id}#avaliacoes`}
                      >
                        Avaliar
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
              </div>
            </li>
          ))}
        </ul>
      )}
        </>
      )}
    </section>
  );
}
