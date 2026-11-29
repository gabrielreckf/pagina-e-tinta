import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../api/client.js";
import Aviso from "../../components/Aviso.jsx";
import Campo from "../../components/Campo.jsx";
import EstadoTela from "../../components/EstadoTela.jsx";
import CabecalhoOrdenavel from "../../components/CabecalhoOrdenavel.jsx";
import Modal from "../../components/Modal.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function BadgeAtivo({ ativo }) {
  return (
    <span className={ativo ? "badge-ativo" : "badge-inativo"}>
      {ativo ? "Ativa" : "Inativa"}
    </span>
  );
}

function rotuloLivros(total, ativos) {
  if (total === 0) {
    return "Nenhum livro";
  }
  const base = total === 1 ? "1 livro" : `${total} livros`;
  const inativos = total - ativos;
  if (inativos <= 0) {
    return base;
  }
  const parteAtivos = ativos === 1 ? "1 ativo" : `${ativos} ativos`;
  const parteInativos = inativos === 1 ? "1 inativo" : `${inativos} inativos`;
  return `${base} (${parteAtivos}, ${parteInativos})`;
}

function ordenarCategorias(lista, ordenacao) {
  const copia = [...lista];
  const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt-BR");
  switch (ordenacao) {
    case "nome_desc":
      return copia.sort((a, b) => b.nome.localeCompare(a.nome, "pt-BR"));
    case "livros_asc":
      return copia.sort(
        (a, b) =>
          (a.total_livros ?? 0) - (b.total_livros ?? 0) || porNome(a, b),
      );
    case "livros_desc":
      return copia.sort(
        (a, b) =>
          (b.total_livros ?? 0) - (a.total_livros ?? 0) || porNome(a, b),
      );
    case "status":
      return copia.sort(
        (a, b) => Number(b.ativo) - Number(a.ativo) || porNome(a, b),
      );
    case "status_inativas":
      return copia.sort(
        (a, b) => Number(a.ativo) - Number(b.ativo) || porNome(a, b),
      );
    default:
      return copia.sort(porNome);
  }
}

export default function AdminCategoriasPage() {
  const { token } = useAuth();
  const [categorias, setCategorias] = useState([]);
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");
  const [aviso, setAviso] = useState(null);

  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [ordenacao, setOrdenacao] = useState("nome");

  const [modal, setModal] = useState(null);
  const [nomeForm, setNomeForm] = useState("");
  const [ativoForm, setAtivoForm] = useState(true);
  const [erroForm, setErroForm] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [desativandoId, setDesativandoId] = useState(null);

  const carregar = useCallback(async (silencioso = false) => {
    if (!silencioso) setEstado("carregando");
    setAviso(null);
    try {
      const dados = await api("/categorias/todas", { token });
      setCategorias(dados);
      setEstado(dados.length === 0 ? "vazio" : "pronto");
    } catch (erro) {
      setMensagemErro(erro.message || "Não foi possível carregar as categorias.");
      setEstado("erro");
    }
  }, [token]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const categoriasVisiveis = useMemo(() => {
    const buscaFiltrada = buscaAplicada.trim().toLowerCase();
    let lista = categorias;
    if (buscaFiltrada) {
      lista = lista.filter((cat) => cat.nome.toLowerCase().includes(buscaFiltrada));
    }
    return ordenarCategorias(lista, ordenacao);
  }, [categorias, buscaAplicada, ordenacao]);

  function aoFiltrar(evento) {
    evento.preventDefault();
    setBuscaAplicada(busca.trim());
  }

  function aoOrdenar(coluna) {
    setOrdenacao((atual) => {
      if (coluna === "nome") return atual === "nome" ? "nome_desc" : "nome";
      if (coluna === "livros") return atual === "livros_asc" ? "livros_desc" : "livros_asc";
      return atual === "status" ? "status_inativas" : "status";
    });
  }

  function abrirNova() {
    setModal("novo");
    setNomeForm("");
    setAtivoForm(true);
    setErroForm("");
    setAviso(null);
  }

  function abrirEditar(categoria) {
    setModal(categoria.id);
    setNomeForm(categoria.nome);
    setAtivoForm(categoria.ativo);
    setErroForm("");
    setAviso(null);
  }

  function fecharModal() {
    setModal(null);
    setErroForm("");
  }

  function validarNome(nome) {
    if (!nome) return "Informe o nome.";
    if (nome.length > 80) return "Nome muito longo.";
    return "";
  }

  async function salvarCategoria(evento) {
    evento.preventDefault();
    const nome = nomeForm.trim();
    const erro = validarNome(nome);
    if (erro) {
      setErroForm(erro);
      return;
    }
    setEnviando(true);
    setErroForm("");
    setAviso(null);
    try {
      if (modal === "novo") {
        await api("/categorias", {
          method: "POST",
          body: { nome },
          token,
        });
        setAviso({ tipo: "sucesso", texto: "Categoria criada." });
      } else {
        await api(`/categorias/${modal}`, {
          method: "PUT",
          body: { nome, ativo: ativoForm },
          token,
        });
        setAviso({ tipo: "sucesso", texto: "Categoria atualizada." });
      }
      fecharModal();
      await carregar(true);
    } catch (erro) {
      setErroForm(erro.message || "Não foi possível salvar.");
    } finally {
      setEnviando(false);
    }
  }

  async function desativar(categoriaId) {
    setDesativandoId(categoriaId);
    setAviso(null);
    try {
      await api(`/categorias/${categoriaId}`, { method: "DELETE", token });
      setAviso({ tipo: "sucesso", texto: "Categoria desativada." });
      await carregar(true);
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível desativar a categoria.",
      });
    } finally {
      setDesativandoId(null);
    }
  }

  if (estado === "carregando" && categorias.length === 0) {
    return (
      <section className="area-admin">
        <h1>Gestão de categorias</h1>
        <EstadoTela estado="carregando" />
      </section>
    );
  }

  if (estado === "erro" && categorias.length === 0) {
    return (
      <section className="area-admin">
        <h1>Gestão de categorias</h1>
        <EstadoTela
          estado="erro"
          mensagem={mensagemErro}
          onTentarNovamente={carregar}
        />
      </section>
    );
  }

  const tituloModal = modal === "novo" ? "Nova categoria" : "Editar categoria";

  return (
    <section className="area-admin">
      <header className="admin-cabecalho">
        <h1>Gestão de categorias</h1>
        <button type="button" className="botao" onClick={abrirNova}>
          Nova categoria
        </button>
      </header>

      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

      <form className="filtro-catalogo filtro-admin-categorias" onSubmit={aoFiltrar}>
        <div className="campo">
          <label htmlFor="admin-cat-busca">Buscar por nome</label>
          <input
            id="admin-cat-busca"
            type="search"
            className="campo-input"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="campo ordenacao-so-mobile">
          <label htmlFor="admin-cat-ordenacao">Ordenar por</label>
          <select
            id="admin-cat-ordenacao"
            className="campo-input"
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
          >
            <option value="nome">Nome (A–Z)</option>
            <option value="nome_desc">Nome (Z–A)</option>
            <option value="livros_asc">Menos livros</option>
            <option value="livros_desc">Mais livros</option>
            <option value="status">Ativas primeiro</option>
            <option value="status_inativas">Inativas primeiro</option>
          </select>
        </div>
        <button type="submit" className="botao">
          Filtrar
        </button>
      </form>

      {estado === "vazio" ? (
        <EstadoTela estado="vazio" fraseVazio="Nenhuma categoria cadastrada." />
      ) : categoriasVisiveis.length === 0 ? (
        <EstadoTela estado="vazio" fraseVazio="Nenhuma categoria encontrada." />
      ) : (
        <div className="tabela-admin-wrapper tabela-admin-rolagem">
          <table className="tabela-admin tabela-admin-cabecalho-fixo">
            <caption className="sr-only">Categorias cadastradas</caption>
            <thead>
              <tr>
                <CabecalhoOrdenavel
                  rotulo="Nome"
                  direcao={ordenacao === "nome" ? "asc" : ordenacao === "nome_desc" ? "desc" : null}
                  onClick={() => aoOrdenar("nome")}
                />
                <CabecalhoOrdenavel
                  rotulo="Livros"
                  direcao={
                    ordenacao === "livros_asc"
                      ? "asc"
                      : ordenacao === "livros_desc"
                        ? "desc"
                        : null
                  }
                  onClick={() => aoOrdenar("livros")}
                />
                <CabecalhoOrdenavel
                  rotulo="Status"
                  direcao={
                    ordenacao === "status"
                      ? "asc"
                      : ordenacao === "status_inativas"
                        ? "desc"
                        : null
                  }
                  onClick={() => aoOrdenar("status")}
                />
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {categoriasVisiveis.map((cat) => (
                <tr key={cat.id} className={!cat.ativo ? "linha-inativa" : ""}>
                  <td className="nome-acervo">{cat.nome}</td>
                  <td data-rotulo="Livros">
                    {rotuloLivros(cat.total_livros ?? 0, cat.livros_ativos ?? 0)}
                  </td>
                  <td data-rotulo="Status">
                    <BadgeAtivo ativo={cat.ativo} />
                  </td>
                  <td>
                    <div className="acoes-linha">
                      <button
                        type="button"
                        className="acao-admin-editar"
                        onClick={() => abrirEditar(cat)}
                      >
                        Editar
                      </button>
                      {cat.ativo ? (
                        <button
                          type="button"
                          className="acao-admin-desativar"
                          disabled={desativandoId === cat.id}
                          onClick={() => desativar(cat.id)}
                        >
                          {desativandoId === cat.id ? "Desativando..." : "Desativar"}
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

      <Modal aberto={modal !== null} titulo={tituloModal} onFechar={fecharModal}>
        <form className="formulario-auth" onSubmit={salvarCategoria}>
          <Campo
            id="categoria-modal-nome"
            label="Nome"
            valor={nomeForm}
            onChange={(e) => setNomeForm(e.target.value)}
            erro={erroForm}
          />
          {modal !== "novo" ? (
            <div className="campo campo-checkbox">
              <input
                id="categoria-modal-ativa"
                type="checkbox"
                checked={ativoForm}
                onChange={(e) => setAtivoForm(e.target.checked)}
              />
              <label htmlFor="categoria-modal-ativa">Categoria ativa</label>
            </div>
          ) : null}
          <div className="acoes-form-admin">
            <button type="submit" className="botao" disabled={enviando}>
              {enviando
                ? "Salvando..."
                : modal === "novo"
                  ? "Criar categoria"
                  : "Salvar alterações"}
            </button>
            <button
              type="button"
              className="botao-cancelar"
              onClick={fecharModal}
              disabled={enviando}
            >
              Cancelar
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}