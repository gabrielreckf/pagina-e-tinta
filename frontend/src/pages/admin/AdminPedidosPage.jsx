import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client.js";
import BadgeStatus, { ROTULOS_STATUS } from "../../components/BadgeStatus.jsx";
import CapaLivro from "../../components/CapaLivro.jsx";
import { formatarPreco } from "../../components/CardProduto.jsx";
import EstadoTela from "../../components/EstadoTela.jsx";
import { formatarData } from "../../components/formatarData.js";
import Paginacao from "../../components/Paginacao.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const STATUS_OPCOES = [
  { valor: "", rotulo: "Todos" },
  ...Object.entries(ROTULOS_STATUS).map(([valor, rotulo]) => ({ valor, rotulo })),
];

const DESTINOS = {
  aguardando_pagamento: ["pago", "cancelado"],
  pago: ["enviado", "cancelado"],
  enviado: ["entregue"],
  entregue: [],
  cancelado: [],
};

function CabecalhoGestao({ busca, aoMudarBusca, filtroStatus, aoMudarFiltro, aoFiltrar }) {
  return (
    <div className="pedidos-topo">
      <h1>Gestão de pedidos</h1>
      <form className="pedidos-busca" onSubmit={aoFiltrar}>
        <label className="sr-only" htmlFor="busca-pedido">
          Buscar por cliente, pedido ou livro
        </label>
        <input
          id="busca-pedido"
          type="search"
          className="campo-input"
          placeholder="Buscar por cliente, pedido ou livro"
          value={busca}
          onChange={aoMudarBusca}
        />
        <div className="pedidos-status">
          <label htmlFor="filtro-status">Status</label>
          <select
            id="filtro-status"
            className="campo-input"
            value={filtroStatus}
            onChange={aoMudarFiltro}
          >
            {STATUS_OPCOES.map((op) => (
              <option key={op.valor || "todos"} value={op.valor}>
                {op.rotulo}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="botao">
          Buscar pedidos
        </button>
      </form>
    </div>
  );
}

export default function AdminPedidosPage() {
  const { token } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");
  const [selecionados, setSelecionados] = useState({});
  const [salvandoId, setSalvandoId] = useState(null);
  const [errosPorPedido, setErrosPorPedido] = useState({});

  const porPagina = 5;

  const carregar = useCallback(async () => {
    setEstado("carregando");
    setErrosPorPedido({});
    try {
      const params = new URLSearchParams({
        pagina: String(pagina),
        por_pagina: String(porPagina),
      });
      if (filtroStatus) {
        params.set("status", filtroStatus);
      }
      if (buscaAplicada) {
        params.set("busca", buscaAplicada);
      }
      const dados = await api(`/pedidos?${params}`, { token });
      setPedidos(dados.itens);
      setTotal(dados.total);
      const iniciais = {};
      dados.itens.forEach((p) => {
        const opcoes = DESTINOS[p.status] ?? [];
        if (opcoes.length > 0) {
          iniciais[p.id] = opcoes[0].valor;
        }
      });
      setSelecionados(iniciais);
      setEstado(dados.itens.length === 0 ? "vazio" : "pronto");
    } catch (erro) {
      setMensagemErro(erro.message || "Não foi possível carregar os pedidos.");
      setEstado("erro");
    }
  }, [token, pagina, filtroStatus, buscaAplicada]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function aoMudarFiltro(evento) {
    setFiltroStatus(evento.target.value);
    setPagina(1);
  }

  function aoFiltrar(evento) {
    evento.preventDefault();
    setBuscaAplicada(busca.trim());
    setPagina(1);
  }

  async function salvarStatus(pedidoId) {
    const novoStatus = selecionados[pedidoId];
    if (!novoStatus) return;
    setSalvandoId(pedidoId);
    setErrosPorPedido((prev) => {
      const copia = { ...prev };
      delete copia[pedidoId];
      return copia;
    });
    try {
      await api(`/pedidos/${pedidoId}/status`, {
        method: "PATCH",
        body: { status: novoStatus },
        token,
      });
      await carregar();
    } catch (erro) {
      setErrosPorPedido((prev) => ({
        ...prev,
        [pedidoId]: erro.message || "Não foi possível alterar o status.",
      }));
    } finally {
      setSalvandoId(null);
    }
  }

  const cabecalho = (
    <CabecalhoGestao
      busca={busca}
      aoMudarBusca={(evento) => setBusca(evento.target.value)}
      filtroStatus={filtroStatus}
      aoMudarFiltro={aoMudarFiltro}
      aoFiltrar={aoFiltrar}
    />
  );

  if (estado === "carregando" && pedidos.length === 0) {
    return (
      <section className="registro-pedidos">
        {cabecalho}
        <EstadoTela estado="carregando" />
      </section>
    );
  }

  if (estado === "erro" && pedidos.length === 0) {
    return (
      <section className="registro-pedidos">
        {cabecalho}
        <EstadoTela
          estado="erro"
          mensagem={mensagemErro}
          onTentarNovamente={carregar}
        />
      </section>
    );
  }

  return (
    <section className="registro-pedidos">
      {cabecalho}

      {estado === "carregando" ? (
        <p className="pedidos-carregando" aria-live="polite">
          Atualizando lista…
        </p>
      ) : null}

      {estado === "vazio" ? (
        <EstadoTela estado="vazio" fraseVazio="Nenhum pedido encontrado." />
      ) : (
        <ul className="lista-pedidos lista-pedidos-admin" aria-busy={estado === "carregando"}>
          {pedidos.map((pedido) => {
            const destinos = DESTINOS[pedido.status] ?? [];
            const statusFinal = destinos.length === 0;
            return (
              <li key={pedido.id} className="cartao-pedido cartao-pedido-admin pedido-ficha">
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
                  <p>
                    {pedido.usuario.nome} ({pedido.usuario.email})
                  </p>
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
                <div className="pedido-corpo-admin">
                  <ul className="pedido-itens pedido-itens-resumo">
                    {pedido.itens.map((item) => (
                      <li key={item.id}>
                        <span className="pedido-item-nome">{item.nome}</span>
                        <span>Qtd. {item.quantidade}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pedido-acao-status">
                    {statusFinal ? (
                      <p className="status-final">Status final.</p>
                    ) : (
                      <>
                        <label htmlFor={`status-${pedido.id}`} className="rotulo-status">
                          Novo status
                        </label>
                        <select
                          id={`status-${pedido.id}`}
                          className="campo-input"
                          value={selecionados[pedido.id] ?? destinos[0] ?? ""}
                          onChange={(e) =>
                            setSelecionados((prev) => ({
                              ...prev,
                              [pedido.id]: e.target.value,
                            }))
                          }
                        >
                          {destinos.map((valor) => (
                            <option key={valor} value={valor}>
                              {ROTULOS_STATUS[valor]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="botao"
                          disabled={salvandoId === pedido.id}
                          onClick={() => salvarStatus(pedido.id)}
                        >
                          Salvar
                        </button>
                      </>
                    )}
                    {errosPorPedido[pedido.id] ? (
                      <p className="erro-pedido-linha" role="alert">
                        {errosPorPedido[pedido.id]}
                      </p>
                    ) : null}
                  </div>
                </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {total > porPagina ? (
        <Paginacao
          rotulo="Paginação de pedidos"
          pagina={pagina}
          porPagina={porPagina}
          total={total}
          onMudarPagina={setPagina}
        />
      ) : null}
    </section>
  );
}