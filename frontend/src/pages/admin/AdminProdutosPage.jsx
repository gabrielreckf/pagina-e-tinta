import { useCallback, useEffect, useState } from "react";
import { api, apiArquivo } from "../../api/client.js";
import Aviso from "../../components/Aviso.jsx";
import StatusEtiqueta from "../../components/StatusEtiqueta.jsx";
import EstadoTela from "../../components/EstadoTela.jsx";
import FormProduto, { estadoInicialProduto } from "../../components/FormProduto.jsx";
import Paginacao from "../../components/Paginacao.jsx";
import { formatarPreco } from "../../components/CardProduto.jsx";
import CabecalhoOrdenavel from "../../components/CabecalhoOrdenavel.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const POR_PAGINA = 12;

function validarFormulario(valores) {
  const erros = {};
  const nome = valores.nome.trim();
  if (!nome) {
    erros.nome = "Informe o título.";
  } else if (nome.length > 160) {
    erros.nome = "Título muito longo.";
  }
  if (!valores.descricao.trim()) {
    erros.descricao = "Informe a descrição.";
  }
  const precoNum = Number(valores.preco);
  if (!valores.preco || Number.isNaN(precoNum) || precoNum <= 0) {
    erros.preco = "Preço deve ser maior que zero.";
  }
  const estoqueNum = Number(valores.estoque);
  if (
    valores.estoque === "" ||
    Number.isNaN(estoqueNum) ||
    estoqueNum < 0 ||
    !Number.isInteger(estoqueNum)
  ) {
    erros.estoque = "Estoque inválido.";
  }
  if (!valores.categoria_id) {
    erros.categoria_id = "Escolha uma categoria.";
  }
  const url = valores.imagem_url.trim();
  if (url && !/^https?:\/\//i.test(url)) {
    erros.imagem_url = "Use http:// ou https://.";
  }
  return erros;
}

function montarCorpo(valores) {
  const imagem = valores.imagem_url.trim();
  return {
    nome: valores.nome.trim(),
    descricao: valores.descricao.trim(),
    preco: Number(valores.preco).toFixed(2),
    estoque: Number(valores.estoque),
    imagem_url: imagem || null,
    ativo: valores.ativo,
    categoria_id: Number(valores.categoria_id),
  };
}

export default function AdminProdutosPage() {
  const { token } = useAuth();
  const [categorias, setCategorias] = useState([]);
  const [itens, setItens] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [ordenacao, setOrdenacao] = useState("nome");
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");
  const [aviso, setAviso] = useState(null);

  const [modoForm, setModoForm] = useState(null);
  const [produtoForm, setProdutoForm] = useState(estadoInicialProduto());
  const [errosForm, setErrosForm] = useState({});
  const [enviandoForm, setEnviandoForm] = useState(false);
  const [enviandoCapa, setEnviandoCapa] = useState(false);
  const [desativandoId, setDesativandoId] = useState(null);
  const [filtroTick, setFiltroTick] = useState(0);

  const carregarCategorias = useCallback(async () => {
    try {
      const dados = await api("/categorias/todas", { token });
      setCategorias(dados);
    } catch {
      setCategorias([]);
    }
  }, [token]);

  const carregar = useCallback(async () => {
    setEstado("carregando");
    try {
      const params = new URLSearchParams({
        pagina: String(pagina),
        por_pagina: String(POR_PAGINA),
      });
      if (busca.trim()) params.set("busca", busca.trim());
      if (categoriaFiltro) params.set("categoria", categoriaFiltro);
      if (ordenacao !== "nome") params.set("ordenacao", ordenacao);
      const dados = await api(`/produtos/admin?${params}`, { token });
      setItens(dados.itens);
      setTotal(dados.total);
      setEstado(dados.itens.length === 0 ? "vazio" : "pronto");
    } catch (erro) {
      setMensagemErro(erro.message || "Não foi possível carregar os livros.");
      setEstado("erro");
    }
  }, [token, pagina, busca, categoriaFiltro, ordenacao]);

  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  useEffect(() => {
    carregar();
  }, [carregar, filtroTick]);

  function aoFiltrar(evento) {
    evento.preventDefault();
    setPagina(1);
    setFiltroTick((t) => t + 1);
  }

  function aoOrdenar(coluna) {
    setPagina(1);
    setOrdenacao((atual) => {
      if (coluna === "nome") return "nome";
      const pares = {
        categoria: ["categoria_asc", "categoria_desc"],
        preco: ["preco_asc", "preco_desc"],
        estoque: ["estoque_asc", "estoque_desc"],
        status: ["status_asc", "status_desc"],
      };
      const [crescente, decrescente] = pares[coluna];
      return atual === crescente ? decrescente : crescente;
    });
  }

  function abrirNovo() {
    setModoForm("novo");
    setProdutoForm(estadoInicialProduto());
    setErrosForm({});
    setAviso(null);
  }

  function abrirEditar(produto) {
    setModoForm(produto.id);
    setProdutoForm(estadoInicialProduto(produto));
    setErrosForm({});
    setAviso(null);
  }

  function fecharForm() {
    setModoForm(null);
    setErrosForm({});
  }

  function mudarCampo(campo, valor) {
    setProdutoForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function aoArquivoCapa(arquivo) {
    const tipos = ["image/jpeg", "image/png", "image/webp"];
    if (!tipos.includes(arquivo.type)) {
      setErrosForm((prev) => ({
        ...prev,
        imagem_url: "Use uma imagem JPG, PNG ou WebP.",
      }));
      return;
    }
    if (arquivo.size > 2 * 1024 * 1024) {
      setErrosForm((prev) => ({
        ...prev,
        imagem_url: "A imagem passa de 2 MB.",
      }));
      return;
    }
    setEnviandoCapa(true);
    setErrosForm((prev) => ({ ...prev, imagem_url: "" }));
    try {
      const dados = await apiArquivo("/produtos/capas", { arquivo, token });
      setProdutoForm((prev) => ({ ...prev, imagem_url: dados.imagem_url }));
    } catch (erro) {
      setErrosForm((prev) => ({
        ...prev,
        imagem_url: erro.message || "Não foi possível enviar a imagem.",
      }));
    } finally {
      setEnviandoCapa(false);
    }
  }

  async function salvarForm(evento) {
    evento.preventDefault();
    const erros = validarFormulario(produtoForm);
    setErrosForm(erros);
    if (Object.keys(erros).length > 0) return;

    setEnviandoForm(true);
    setAviso(null);
    const corpo = montarCorpo(produtoForm);
    try {
      if (modoForm === "novo") {
        await api("/produtos", { method: "POST", body: corpo, token });
        setAviso({ tipo: "sucesso", texto: "Livro cadastrado." });
      } else {
        await api(`/produtos/${modoForm}`, {
          method: "PUT",
          body: corpo,
          token,
        });
        setAviso({ tipo: "sucesso", texto: "Livro atualizado." });
      }
      fecharForm();
      await carregar();
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível salvar o livro.",
      });
    } finally {
      setEnviandoForm(false);
    }
  }

  async function desativar(produtoId) {
    setDesativandoId(produtoId);
    setAviso(null);
    try {
      await api(`/produtos/${produtoId}`, { method: "DELETE", token });
      setAviso({ tipo: "sucesso", texto: "Livro desativado." });
      if (modoForm === produtoId) {
        fecharForm();
      }
      await carregar();
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível desativar o livro.",
      });
    } finally {
      setDesativandoId(null);
    }
  }

  if (estado === "carregando" && itens.length === 0 && !modoForm) {
    return (
      <section className="area-admin">
        <h1>Gestão de livros</h1>
        <EstadoTela estado="carregando" />
      </section>
    );
  }

  if (estado === "erro" && itens.length === 0 && !modoForm) {
    return (
      <section className="area-admin">
        <h1>Gestão de livros</h1>
        <EstadoTela
          estado="erro"
          mensagem={mensagemErro}
          onTentarNovamente={carregar}
        />
      </section>
    );
  }

  const editando = modoForm && modoForm !== "novo";

  return (
    <section className="area-admin">
      <header className="admin-cabecalho">
        <h1>{editando ? "Editar livro" : "Gestão de livros"}</h1>
        {!modoForm ? (
          <button type="button" className="botao" onClick={abrirNovo}>
            Novo livro
          </button>
        ) : null}
      </header>

      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

      {modoForm ? (
        <FormProduto
          titulo={modoForm === "novo" ? "Cadastrar livro" : "Editar livro"}
          valores={produtoForm}
          onChange={mudarCampo}
          categorias={categorias}
          erros={errosForm}
          onSubmit={salvarForm}
          onCancelar={fecharForm}
          enviando={enviandoForm}
          enviandoCapa={enviandoCapa}
          onArquivoCapa={aoArquivoCapa}
          textoBotao={modoForm === "novo" ? "Cadastrar" : "Salvar"}
        />
      ) : null}

      {!editando ? (
        <>
      <form className="filtro-catalogo filtro-admin-livros" onSubmit={aoFiltrar}>
        <div className="campo">
          <label htmlFor="admin-busca">Buscar por título</label>
          <input
            id="admin-busca"
            type="search"
            className="campo-input"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="campo">
          <label htmlFor="admin-categoria">Categoria</label>
          <select
            id="admin-categoria"
            className="campo-input"
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
          >
            <option value="">Todas</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="campo ordenacao-so-mobile">
          <label htmlFor="admin-ordenacao">Ordenar por</label>
          <select
            id="admin-ordenacao"
            className="campo-input"
            value={ordenacao}
            onChange={(e) => {
              setPagina(1);
              setOrdenacao(e.target.value);
            }}
          >
            <option value="nome">Nome (A–Z)</option>
            <option value="categoria_asc">Categoria (A–Z)</option>
            <option value="categoria_desc">Categoria (Z–A)</option>
            <option value="preco_asc">Menor preço</option>
            <option value="preco_desc">Maior preço</option>
            <option value="estoque_asc">Menor estoque</option>
            <option value="estoque_desc">Maior estoque</option>
            <option value="status_asc">Status (ativos primeiro)</option>
            <option value="status_desc">Status (inativos primeiro)</option>
          </select>
        </div>
        <button type="submit" className="botao">
          Filtrar
        </button>
      </form>

      {estado === "vazio" ? (
        <EstadoTela estado="vazio" fraseVazio="Nenhum livro encontrado." />
      ) : (
        <div className="tabela-admin-wrapper tabela-admin-rolagem">
          <table className="tabela-admin tabela-admin-cabecalho-fixo">
            <caption className="sr-only">Livros do catálogo</caption>
            <thead>
              <tr>
                <CabecalhoOrdenavel
                  rotulo="Título"
                  direcao={ordenacao === "nome" ? "asc" : null}
                  onClick={() => aoOrdenar("nome")}
                />
                <CabecalhoOrdenavel
                  rotulo="Categoria"
                  direcao={
                    ordenacao === "categoria_asc"
                      ? "asc"
                      : ordenacao === "categoria_desc"
                        ? "desc"
                        : null
                  }
                  onClick={() => aoOrdenar("categoria")}
                />
                <CabecalhoOrdenavel
                  rotulo="Preço"
                  direcao={
                    ordenacao === "preco_asc"
                      ? "asc"
                      : ordenacao === "preco_desc"
                        ? "desc"
                        : null
                  }
                  onClick={() => aoOrdenar("preco")}
                />
                <CabecalhoOrdenavel
                  rotulo="Estoque"
                  direcao={
                    ordenacao === "estoque_asc"
                      ? "asc"
                      : ordenacao === "estoque_desc"
                        ? "desc"
                        : null
                  }
                  onClick={() => aoOrdenar("estoque")}
                />
                <CabecalhoOrdenavel
                  rotulo="Status"
                  direcao={
                    ordenacao === "status_asc"
                      ? "asc"
                      : ordenacao === "status_desc"
                        ? "desc"
                        : null
                  }
                  onClick={() => aoOrdenar("status")}
                />
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((livro) => (
                <tr key={livro.id} className={!livro.ativo ? "linha-inativa" : ""}>
                  <td className="nome-acervo">{livro.nome}</td>
                  <td data-rotulo="Categoria">{livro.categoria.nome}</td>
                  <td data-rotulo="Preço">{formatarPreco(livro.preco)}</td>
                  <td data-rotulo="Estoque">{livro.estoque}</td>
                  <td data-rotulo="Status">
                    <StatusEtiqueta ativo={livro.ativo} esgotado={livro.estoque <= 0} />
                  </td>
                  <td>
                    <div className="acoes-linha">
                      <button
                        type="button"
                        className="acao-admin-editar"
                        onClick={() => abrirEditar(livro)}
                      >
                        Editar
                      </button>
                      {livro.ativo ? (
                        <button
                          type="button"
                          className="acao-admin-desativar"
                          disabled={desativandoId === livro.id}
                          onClick={() => desativar(livro.id)}
                        >
                          {desativandoId === livro.id ? "Desativando..." : "Desativar"}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Paginacao
        rotulo="Paginação do catálogo admin"
        pagina={pagina}
        porPagina={POR_PAGINA}
        total={total}
        onMudarPagina={setPagina}
      />
        </>
      ) : null}
    </section>
  );
}