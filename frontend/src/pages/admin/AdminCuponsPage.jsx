import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client.js";
import Aviso from "../../components/Aviso.jsx";
import StatusEtiqueta from "../../components/StatusEtiqueta.jsx";
import { formatarData } from "../../components/formatarData.js";
import Campo from "../../components/Campo.jsx";
import EstadoTela from "../../components/EstadoTela.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const vazio = {
  codigo: "",
  percentual: "10",
  valido_de: "",
  valido_ate: "",
  limite_uso: "10",
  ativo: true,
};

function paraCampoData(iso) {
  const data = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}T${pad(data.getHours())}:${pad(data.getMinutes())}`;
}

export default function AdminCuponsPage() {
  const { token } = useAuth();
  const [cupons, setCupons] = useState([]);
  const [estado, setEstado] = useState("carregando");
  const [mensagemErro, setMensagemErro] = useState("");
  const [aviso, setAviso] = useState(null);

  const [formNovo, setFormNovo] = useState(vazio);
  const [errosNovo, setErrosNovo] = useState({});
  const [criando, setCriando] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [formEditado, setFormEditado] = useState(vazio);
  const [errosEditado, setErrosEditado] = useState({});
  const [salvandoId, setSalvandoId] = useState(null);
  const [desativandoId, setDesativandoId] = useState(null);

  const carregar = useCallback(async () => {
    setEstado("carregando");
    try {
      const dados = await api("/cupons", { token });
      setCupons(dados);
      setEstado(dados.length === 0 ? "vazio" : "pronto");
    } catch (erro) {
      setMensagemErro(erro.message || "Não foi possível carregar os cupons.");
      setEstado("erro");
    }
  }, [token]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function validar(form, editando) {
    const proximos = {};
    const percentual = Number(form.percentual);
    const limite = Number(form.limite_uso);
    if (!editando && !form.codigo.trim()) {
      proximos.codigo = "Informe o código.";
    }
    if (!form.percentual || Number.isNaN(percentual) || percentual <= 0 || percentual > 100) {
      proximos.percentual = "Use um percentual entre 0 e 100.";
    }
    if (!form.valido_de || !form.valido_ate || new Date(form.valido_ate) <= new Date(form.valido_de)) {
      proximos.validade = "A validade final precisa ser depois do início.";
    }
    if (!Number.isInteger(limite) || limite < 1) {
      proximos.limite_uso = "O limite precisa ser um inteiro maior que zero.";
    }
    return proximos;
  }

  function abrirEditar(cupom) {
    setEditandoId(cupom.id);
    setFormEditado({
      codigo: cupom.codigo,
      percentual: cupom.percentual,
      valido_de: paraCampoData(cupom.valido_de),
      valido_ate: paraCampoData(cupom.valido_ate),
      limite_uso: String(cupom.limite_uso),
      ativo: cupom.ativo,
    });
    setErrosEditado({});
    setAviso(null);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setFormEditado(vazio);
    setErrosEditado({});
  }

  async function criarCupom(evento) {
    evento.preventDefault();
    const proximos = validar(formNovo, false);
    setErrosNovo(proximos);
    if (Object.keys(proximos).length > 0) return;
    setCriando(true);
    setAviso(null);
    try {
      await api("/cupons", {
        method: "POST",
        token,
        body: {
          codigo: formNovo.codigo.trim(),
          percentual: Number(formNovo.percentual).toFixed(2),
          valido_de: new Date(formNovo.valido_de).toISOString(),
          valido_ate: new Date(formNovo.valido_ate).toISOString(),
          limite_uso: Number(formNovo.limite_uso),
        },
      });
      setFormNovo(vazio);
      setAviso({ tipo: "sucesso", texto: "Cupom criado." });
      await carregar();
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível criar o cupom.",
      });
    } finally {
      setCriando(false);
    }
  }

  async function salvarEdicao(evento) {
    evento.preventDefault();
    if (!editandoId) return;
    const proximos = validar(formEditado, true);
    setErrosEditado(proximos);
    if (Object.keys(proximos).length > 0) return;
    setSalvandoId(editandoId);
    setAviso(null);
    try {
      await api(`/cupons/${editandoId}`, {
        method: "PUT",
        token,
        body: {
          percentual: Number(formEditado.percentual).toFixed(2),
          valido_de: new Date(formEditado.valido_de).toISOString(),
          valido_ate: new Date(formEditado.valido_ate).toISOString(),
          limite_uso: Number(formEditado.limite_uso),
          ativo: formEditado.ativo,
        },
      });
      cancelarEdicao();
      setAviso({ tipo: "sucesso", texto: "Cupom atualizado." });
      await carregar();
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível salvar o cupom.",
      });
    } finally {
      setSalvandoId(null);
    }
  }

  async function desativar(cupomId) {
    setDesativandoId(cupomId);
    setAviso(null);
    try {
      await api(`/cupons/${cupomId}`, { method: "DELETE", token });
      setAviso({ tipo: "sucesso", texto: "Cupom desativado." });
      if (editandoId === cupomId) {
        cancelarEdicao();
      }
      await carregar();
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível desativar o cupom.",
      });
    } finally {
      setDesativandoId(null);
    }
  }

  if (estado === "carregando") {
    return (
      <section className="area-admin">
        <h1>Gestão de cupons</h1>
        <EstadoTela estado="carregando" />
      </section>
    );
  }

  if (estado === "erro") {
    return (
      <section className="area-admin">
        <h1>Gestão de cupons</h1>
        <EstadoTela estado="erro" mensagem={mensagemErro} onTentarNovamente={carregar} />
      </section>
    );
  }

  function camposCupom(form, erros, mudar) {
    return (
      <>
        <div className="campo-par">
          <Campo
            id="cupom-percentual"
            label="Desconto (%)"
            tipo="number"
            min="0.01"
            step="any"
            valor={form.percentual}
            onChange={(e) => mudar("percentual", e.target.value)}
            erro={erros.percentual}
          />
          <Campo
            id="cupom-limite"
            label="Limite de usos"
            tipo="number"
            min="1"
            step="1"
            valor={form.limite_uso}
            onChange={(e) => mudar("limite_uso", e.target.value)}
            erro={erros.limite_uso}
          />
        </div>
        <Campo
          id="cupom-inicio"
          label="Válido a partir de"
          tipo="datetime-local"
          valor={form.valido_de}
          onChange={(e) => mudar("valido_de", e.target.value)}
        />
        <Campo
          id="cupom-fim"
          label="Válido até"
          tipo="datetime-local"
          valor={form.valido_ate}
          onChange={(e) => mudar("valido_ate", e.target.value)}
          erro={erros.validade}
        />
      </>
    );
  }

  return (
    <section className="area-admin">
      <h1>Gestão de cupons</h1>
      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}

      <div className="gestao-cupons">
        {editandoId ? (
          <form
            className="form-admin-linha form-admin-cupom formulario-auth"
            onSubmit={salvarEdicao}
          >
            <h2 className="form-admin-titulo">Editar {formEditado.codigo}</h2>
            {camposCupom(formEditado, errosEditado, (campo, valor) =>
              setFormEditado((atual) => ({ ...atual, [campo]: valor })),
            )}
            <div className="campo campo-checkbox">
              <input
                id="cupom-ativo-editar"
                type="checkbox"
                checked={formEditado.ativo}
                onChange={(e) =>
                  setFormEditado((atual) => ({ ...atual, ativo: e.target.checked }))
                }
              />
              <label htmlFor="cupom-ativo-editar">Cupom ativo</label>
            </div>
            <div className="acoes-form-admin">
              <button type="submit" className="botao" disabled={salvandoId !== null}>
                {salvandoId ? "Salvando..." : "Salvar alterações"}
              </button>
              <button
                type="button"
                className="botao-cancelar"
                onClick={cancelarEdicao}
                disabled={salvandoId !== null}
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <form
            className="form-admin-linha form-admin-cupom formulario-auth"
            onSubmit={criarCupom}
          >
            <h2 className="form-admin-titulo">Novo cupom</h2>
            <Campo
              id="cupom-codigo"
              label="Código"
              valor={formNovo.codigo}
              onChange={(e) =>
                setFormNovo((atual) => ({
                  ...atual,
                  codigo: e.target.value.toUpperCase(),
                }))
              }
              erro={errosNovo.codigo}
            />
            {camposCupom(formNovo, errosNovo, (campo, valor) =>
              setFormNovo((atual) => ({ ...atual, [campo]: valor })),
            )}
            <button type="submit" className="botao" disabled={criando}>
              {criando ? "Criando..." : "Criar cupom"}
            </button>
          </form>
        )}

        <div className="indice-admin">
          <h2 className="indice-admin-titulo">Índice de cupons</h2>
          {estado === "vazio" ? (
            <EstadoTela estado="vazio" fraseVazio="Nenhum cupom cadastrado." />
          ) : (
            <ul className="lista-vales">
              {cupons.map((cupom) => (
                <li key={cupom.id} className="vale-cupom">
                  <header className="vale-cabecalho">
                    <h3>{cupom.codigo}</h3>
                    <StatusEtiqueta
                      ativo={cupom.ativo}
                      esgotado={cupom.usos >= cupom.limite_uso}
                    />
                  </header>
                  <p className="vale-desconto">
                    <strong>{Number(cupom.percentual).toLocaleString("pt-BR")}%</strong> de desconto
                  </p>
                  <dl className="vale-dados">
                    <dt>Início</dt><dd><time dateTime={cupom.valido_de}>{formatarData(cupom.valido_de)}</time></dd>
                    <dt>Término</dt><dd><time dateTime={cupom.valido_ate}>{formatarData(cupom.valido_ate)}</time></dd>
                    <dt>Usos realizados</dt><dd>{cupom.usos} de {cupom.limite_uso}</dd>
                  </dl>
                  <div className="acoes-linha">
                    <button
                      type="button"
                      className="acao-admin-editar"
                      onClick={() => abrirEditar(cupom)}
                    >
                      Editar
                    </button>
                    {cupom.ativo ? (
                      <button
                        type="button"
                        className="acao-admin-desativar"
                        disabled={desativandoId === cupom.id}
                        onClick={() => desativar(cupom.id)}
                      >
                        {desativandoId === cupom.id ? "Desativando..." : "Desativar"}
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}