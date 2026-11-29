import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";
import CardProduto from "../components/CardProduto.jsx";
import CarrosselNovidades from "../components/CarrosselNovidades.jsx";
import EstadoTela from "../components/EstadoTela.jsx";
import Paginacao from "../components/Paginacao.jsx";

const POR_PAGINA = 12;

export default function CatalogoPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const buscaParam = searchParams.get("busca") || "";
  const categoriaParam = searchParams.get("categoria") || "";
  const ordenacaoParam = searchParams.get("ordenacao") || "nome";
  const visualizacaoParam = searchParams.get("visualizacao") || "grade";
  const paginaParam = parseInt(searchParams.get("pagina") || "1", 10);

  const [busca, setBusca] = useState(buscaParam);
  const [categoria, setCategoria] = useState(categoriaParam);
  const [ordenacao, setOrdenacao] = useState(ordenacaoParam);
  const [visualizacao, setVisualizacao] = useState(visualizacaoParam);
  const [categorias, setCategorias] = useState([]);
  const [lista, setLista] = useState(null);
  const [novidades, setNovidades] = useState(null);
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");

  const mostrarNovidades =
    !buscaParam &&
    !categoriaParam &&
    paginaParam === 1 &&
    ordenacaoParam === "nome";

  useEffect(() => {
    setBusca(buscaParam);
    setCategoria(categoriaParam);
    setOrdenacao(ordenacaoParam);
    setVisualizacao(visualizacaoParam);
  }, [buscaParam, categoriaParam, ordenacaoParam, visualizacaoParam]);

  useEffect(() => {
    api("/categorias")
      .then(setCategorias)
      .catch(() => setCategorias([]));
  }, []);

  const carregarProdutos = useCallback(() => {
    setEstado("carregando");
    const params = new URLSearchParams();
    if (buscaParam) params.set("busca", buscaParam);
    if (categoriaParam) params.set("categoria", categoriaParam);
    if (ordenacaoParam !== "nome") params.set("ordenacao", ordenacaoParam);
    params.set("pagina", String(paginaParam));
    params.set("por_pagina", String(POR_PAGINA));

    api(`/produtos?${params.toString()}`)
      .then((dados) => {
        setLista(dados);
        if (dados.itens.length === 0) {
          setEstado("vazio");
        } else {
          setEstado("pronto");
        }
      })
      .catch((erro) => {
        setMensagemErro(erro.message);
        setEstado("erro");
      });
  }, [buscaParam, categoriaParam, ordenacaoParam, paginaParam]);

  useEffect(() => {
    carregarProdutos();
  }, [carregarProdutos]);

  useEffect(() => {
    if (!mostrarNovidades) {
      setNovidades(null);
      return undefined;
    }
    let ativo = true;
    api("/produtos?ordenacao=recentes&por_pagina=3&pagina=1")
      .then((dados) => {
        if (!ativo) return;
        setNovidades(dados.itens.length > 0 ? dados.itens : null);
      })
      .catch(() => {
        if (ativo) setNovidades(null);
      });
    return () => {
      ativo = false;
    };
  }, [mostrarNovidades]);

  function aplicarParams(novos) {
    if (!busca.trim()) novos.delete("busca");
    else novos.set("busca", busca.trim());
    if (!categoria) novos.delete("categoria");
    else novos.set("categoria", categoria);
    if (ordenacao === "nome") novos.delete("ordenacao");
    else novos.set("ordenacao", ordenacao);
    if (visualizacao === "grade") novos.delete("visualizacao");
    else novos.set("visualizacao", visualizacao);
    novos.set("pagina", "1");
    setSearchParams(novos);
  }

  function aoFiltrar(evento) {
    evento.preventDefault();
    aplicarParams(new URLSearchParams());
  }

  function aoMudarVisualizacao(valor) {
    setVisualizacao(valor);
    const novos = new URLSearchParams(searchParams);
    if (valor === "grade") novos.delete("visualizacao");
    else novos.set("visualizacao", valor);
    setSearchParams(novos);
  }

  function aoMudarPagina(novaPagina) {
    const novos = new URLSearchParams(searchParams);
    novos.set("pagina", String(novaPagina));
    setSearchParams(novos);
  }

  const modoLista = visualizacaoParam === "lista";
  const classeCatalogo = modoLista ? "lista-catalogo" : "grade-catalogo";

  return (
    <section className="catalogo">
      <header className="catalogo-titulo">
        <h1>Catálogo</h1>
      </header>

      {mostrarNovidades && novidades ? (
        <CarrosselNovidades produtos={novidades} />
      ) : null}

      <form className="filtro-catalogo" onSubmit={aoFiltrar}>
        <div className="campo">
          <label htmlFor="busca-nome">Buscar por título</label>
          <input
            id="busca-nome"
            type="search"
            className="campo-input"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="campo">
          <label htmlFor="filtro-categoria">Categoria</label>
          <select
            id="filtro-categoria"
            className="campo-input"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="">Todas</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="filtro-ordenacao">Ordenar por</label>
          <select
            id="filtro-ordenacao"
            className="campo-input"
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
          >
            <option value="nome">Nome (A–Z)</option>
            <option value="preco_asc">Menor preço</option>
            <option value="preco_desc">Maior preço</option>
          </select>
        </div>
        <div className="filtro-catalogo-acao">
          <div className="catalogo-canto">
            {estado === "pronto" && lista ? (
              <span>
                {lista.total} {lista.total === 1 ? "livro" : "livros"}
              </span>
            ) : null}
            <button
              type="button"
              className="vista-icone"
              aria-pressed={modoLista}
              aria-label={modoLista ? "Ver em grade" : "Ver em lista"}
              onClick={() => aoMudarVisualizacao(modoLista ? "grade" : "lista")}
            >
              {modoLista ? (
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="1" y="1" width="6" height="6" />
                  <rect x="9" y="1" width="6" height="6" />
                  <rect x="1" y="9" width="6" height="6" />
                  <rect x="9" y="9" width="6" height="6" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="1" y="2" width="14" height="2.4" />
                  <rect x="1" y="6.8" width="14" height="2.4" />
                  <rect x="1" y="11.6" width="14" height="2.4" />
                </svg>
              )}
            </button>
          </div>
          <button type="submit" className="botao">
            Filtrar
          </button>
        </div>
      </form>

      <EstadoTela
        estado={estado}
        mensagem={mensagemErro}
        fraseVazio="Nenhum livro encontrado."
        acaoVazio={(buscaParam || categoriaParam) && (
          <button type="button" className="botao botao-secundario" onClick={() => setSearchParams({})}>
            Limpar filtros
          </button>
        )}
        onTentarNovamente={carregarProdutos}
      >
        <div className={classeCatalogo}>
          {lista?.itens.map((produto) => (
            <CardProduto
              key={produto.id}
              produto={produto}
              modo={modoLista ? "lista" : "grade"}
            />
          ))}
        </div>
        {lista ? (
          <Paginacao
            pagina={lista.pagina}
            porPagina={lista.por_pagina}
            total={lista.total}
            onMudarPagina={aoMudarPagina}
          />
        ) : null}
      </EstadoTela>
    </section>
  );
}