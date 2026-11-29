import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../api/client.js";
import { formatarPreco } from "../../components/CardProduto.jsx";
import CabecalhoOrdenavel from "../../components/CabecalhoOrdenavel.jsx";
import EstadoTela from "../../components/EstadoTela.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function dataLocal(data) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`;
}

function inicioDoMes() {
  const hoje = new Date();
  return dataLocal(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
}

export default function AdminPainelPage() {
  const { token } = useAuth();
  const [de, setDe] = useState(inicioDoMes);
  const [ate, setAte] = useState(() => dataLocal(new Date()));
  const [deAplicado, setDeAplicado] = useState(inicioDoMes);
  const [ateAplicado, setAteAplicado] = useState(() => dataLocal(new Date()));
  const [painel, setPainel] = useState(null);
  const [ordenacao, setOrdenacao] = useState("quantidade_desc");
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");

  const carregar = useCallback(async () => {
    setEstado("carregando");
    try {
      const params = new URLSearchParams({ de: deAplicado, ate: ateAplicado });
      const dados = await api(`/painel?${params}`, { token });
      setPainel(dados);
      setEstado("pronto");
    } catch (erro) {
      setMensagemErro(erro.message || "Não foi possível carregar o painel.");
      setEstado("erro");
    }
  }, [token, deAplicado, ateAplicado]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function aoFiltrar(evento) {
    evento.preventDefault();
    setDeAplicado(de);
    setAteAplicado(ate);
  }

  function aoOrdenar(coluna) {
    setOrdenacao((atual) => {
      const pares = {
        livro: ["livro_asc", "livro_desc"],
        quantidade: ["quantidade_desc", "quantidade_asc"],
        valor: ["valor_desc", "valor_asc"],
      };
      const [primeiro, segundo] = pares[coluna];
      return atual === primeiro ? segundo : primeiro;
    });
  }

  const maisVendidos = useMemo(() => {
    const itens = [...(painel?.mais_vendidos ?? [])];
    const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt-BR");
    const porQuantidade = (a, b) => a.quantidade - b.quantidade || porNome(a, b);
    const porValor = (a, b) => Number(a.valor) - Number(b.valor) || porNome(a, b);
    if (ordenacao === "livro_asc") itens.sort(porNome);
    if (ordenacao === "livro_desc") itens.sort((a, b) => porNome(b, a));
    if (ordenacao === "quantidade_asc") itens.sort(porQuantidade);
    if (ordenacao === "quantidade_desc") itens.sort((a, b) => porQuantidade(b, a));
    if (ordenacao === "valor_asc") itens.sort(porValor);
    if (ordenacao === "valor_desc") itens.sort((a, b) => porValor(b, a));
    return itens;
  }, [painel, ordenacao]);

  if (estado === "carregando" && !painel) {
    return (
      <section className="area-admin">
        <h1>Painel</h1>
        <EstadoTela estado="carregando" />
      </section>
    );
  }

  if (estado === "erro" && !painel) {
    return (
      <section className="area-admin">
        <h1>Painel</h1>
        <EstadoTela estado="erro" mensagem={mensagemErro} onTentarNovamente={carregar} />
      </section>
    );
  }

  return (
    <section className="area-admin">
      <h1>Painel</h1>
      <form className="filtro-catalogo filtro-admin-pedidos" onSubmit={aoFiltrar}>
        <div className="campo">
          <label htmlFor="painel-de">De</label>
          <input
            id="painel-de"
            type="date"
            className="campo-input"
            value={de}
            onChange={(evento) => setDe(evento.target.value)}
            required
          />
        </div>
        <div className="campo">
          <label htmlFor="painel-ate">Até</label>
          <input
            id="painel-ate"
            type="date"
            className="campo-input"
            value={ate}
            onChange={(evento) => setAte(evento.target.value)}
            required
          />
        </div>
        <button type="submit" className="botao">Filtrar</button>
      </form>

      {estado === "carregando" ? (
        <p className="pedidos-carregando" aria-live="polite">Atualizando painel…</p>
      ) : null}
      {estado === "erro" ? (
        <p className="erro-pedido-linha" role="alert">{mensagemErro}</p>
      ) : null}

      <div className="painel-numeros">
        <article className="painel-ficha">
          <h2>Faturamento</h2>
          <p className="painel-valor">{formatarPreco(painel.faturamento)}</p>
          <p className="painel-nota">Pedidos pagos, enviados ou entregues.</p>
        </article>
        <article className="painel-ficha">
          <h2>Pedidos no período</h2>
          <p className="painel-valor">{painel.total_pedidos}</p>
          <p className="painel-nota">Fora aguardando pagamento e cancelados.</p>
        </article>
      </div>

      <h2 className="painel-subtitulo">Livros mais vendidos</h2>
      {painel.mais_vendidos.length === 0 ? (
        <EstadoTela estado="vazio" fraseVazio="Nenhum livro vendido neste período." />
      ) : (
        <div className="tabela-admin-wrapper tabela-admin-rolagem">
          <table className="tabela-admin tabela-admin-cabecalho-fixo">
            <caption className="sr-only">Livros mais vendidos no período</caption>
            <thead>
              <tr>
                <CabecalhoOrdenavel
                  rotulo="Livro"
                  direcao={
                    ordenacao === "livro_asc" ? "asc" : ordenacao === "livro_desc" ? "desc" : null
                  }
                  onClick={() => aoOrdenar("livro")}
                />
                <CabecalhoOrdenavel
                  rotulo="Quantidade"
                  direcao={
                    ordenacao === "quantidade_asc"
                      ? "asc"
                      : ordenacao === "quantidade_desc"
                        ? "desc"
                        : null
                  }
                  onClick={() => aoOrdenar("quantidade")}
                />
                <CabecalhoOrdenavel
                  rotulo="Valor"
                  direcao={
                    ordenacao === "valor_asc" ? "asc" : ordenacao === "valor_desc" ? "desc" : null
                  }
                  onClick={() => aoOrdenar("valor")}
                />
              </tr>
            </thead>
            <tbody>
              {maisVendidos.map((livro) => (
                <tr key={livro.produto_id}>
                  <td className="nome-acervo" data-rotulo="Livro">{livro.nome}</td>
                  <td data-rotulo="Quantidade">{livro.quantidade}</td>
                  <td data-rotulo="Valor">{formatarPreco(livro.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
