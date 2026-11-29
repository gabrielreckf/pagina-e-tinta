import { useState } from "react";
import Aviso from "../components/Aviso.jsx";
import Campo from "../components/Campo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function PerfilPage() {
  const { usuario, atualizarPerfil } = useAuth();

  const [nome, setNome] = useState(usuario.nome);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [senhaNova, setSenhaNova] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erroNome, setErroNome] = useState("");
  const [erroSenhaAtual, setErroSenhaAtual] = useState("");
  const [erroSenhaNova, setErroSenhaNova] = useState("");
  const [erroConfirmar, setErroConfirmar] = useState("");
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);

  function algumCampoSenhaPreenchido() {
    return (
      senhaAtual.trim() !== "" ||
      senhaNova.trim() !== "" ||
      confirmar.trim() !== ""
    );
  }

  async function aoEnviar(evento) {
    evento.preventDefault();
    setAviso(null);
    setErroNome("");
    setErroSenhaAtual("");
    setErroSenhaNova("");
    setErroConfirmar("");

    const nomeTrim = nome.trim();
    let valido = true;

    if (!nomeTrim) {
      setErroNome("Informe o nome.");
      valido = false;
    } else if (nomeTrim.length > 120) {
      setErroNome("Nome muito longo.");
      valido = false;
    }

    const senhaNovaTrim = senhaNova.trim();
    if (algumCampoSenhaPreenchido()) {
      if (!senhaAtual.trim()) {
        setErroSenhaAtual("Informe a senha atual.");
        valido = false;
      }
      if (senhaNovaTrim.length > 72) {
        setErroSenhaNova("A senha nova passa de 72 caracteres.");
        valido = false;
      } else if (senhaNovaTrim.length < 8) {
        setErroSenhaNova("Use pelo menos 8 caracteres.");
        valido = false;
      }
      if (senhaNovaTrim !== confirmar.trim()) {
        setErroConfirmar("As senhas não coincidem.");
        valido = false;
      }
    }

    if (!valido || !nomeTrim) {
      return;
    }

    setEnviando(true);
    try {
      await atualizarPerfil({
        nome: nomeTrim,
        senhaAtual,
        senhaNova: senhaNovaTrim,
      });
      setAviso({ tipo: "sucesso", texto: "Perfil atualizado." });
      setSenhaAtual("");
      setSenhaNova("");
      setConfirmar("");
    } catch (erro) {
      setAviso({
        tipo: "erro",
        texto: erro.message || "Não foi possível atualizar o perfil.",
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="ficha-leitor perfil-leitor">
      <h1>Perfil</h1>
      {aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}
      <form className="formulario-auth" onSubmit={aoEnviar}>
        <div className="campo">
          <label htmlFor="perfil-email">E-mail</label>
          <input
            id="perfil-email"
            type="text"
            className="campo-input"
            value={usuario.email}
            readOnly
            autoComplete="email"
          />
        </div>
        <Campo
          id="perfil-nome"
          label="Nome"
          valor={nome}
          onChange={(e) => setNome(e.target.value)}
          autoComplete="name"
          erro={erroNome}
          required
        />
        <fieldset className="fieldset-senha">
          <legend>Trocar senha (opcional)</legend>
          <Campo
            id="perfil-senha-atual"
            label="Senha atual"
            tipo="password"
            valor={senhaAtual}
            onChange={(e) => setSenhaAtual(e.target.value)}
            autoComplete="current-password"
            erro={erroSenhaAtual}
          />
          <Campo
            id="perfil-senha-nova"
            label="Senha nova (8 a 72 caracteres)"
            tipo="password"
            valor={senhaNova}
            onChange={(e) => setSenhaNova(e.target.value)}
            autoComplete="new-password"
            erro={erroSenhaNova}
          />
          <Campo
            id="perfil-confirmar"
            label="Confirmar senha"
            tipo="password"
            valor={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            autoComplete="new-password"
            erro={erroConfirmar}
          />
        </fieldset>
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Salvando…" : "Salvar"}
        </button>
      </form>
    </section>
  );
}