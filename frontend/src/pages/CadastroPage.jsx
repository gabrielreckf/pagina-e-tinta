import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Aviso from "../components/Aviso.jsx";
import Campo from "../components/Campo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function CadastroPage() {
  const { registrar } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erroSenha, setErroSenha] = useState("");
  const [erroConfirmar, setErroConfirmar] = useState("");
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar(evento) {
    evento.preventDefault();
    setErroGeral("");
    setErroSenha("");
    setErroConfirmar("");

    let valido = true;
    if (senha.length < 8) {
      setErroSenha("Use pelo menos 8 caracteres.");
      valido = false;
    }
    if (senha !== confirmar) {
      setErroConfirmar("As senhas não coincidem.");
      valido = false;
    }
    if (!valido) return;

    setEnviando(true);
    try {
      await registrar(nome, email, senha);
      navigate("/login", {
        state: { aviso: "Conta criada. Entre com seu e-mail." },
      });
    } catch (erro) {
      if (erro.status === 409) {
        setErroGeral("E-mail já cadastrado.");
      } else {
        setErroGeral(erro.message || "Não foi possível criar a conta.");
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="ficha-leitor">
      <h1>Criar conta</h1>
      {erroGeral ? <Aviso tipo="erro">{erroGeral}</Aviso> : null}
      <form className="formulario-auth" onSubmit={aoEnviar}>
        <Campo
          id="cadastro-nome"
          label="Nome"
          valor={nome}
          onChange={(e) => setNome(e.target.value)}
          autoComplete="name"
          required
        />
        <Campo
          id="cadastro-email"
          label="E-mail"
          tipo="email"
          valor={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <Campo
          id="cadastro-senha"
          label="Senha (mínimo de 8 caracteres)"
          tipo="password"
          valor={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoComplete="new-password"
          erro={erroSenha}
          required
        />
        <Campo
          id="cadastro-confirmar"
          label="Confirmar senha"
          tipo="password"
          valor={confirmar}
          onChange={(e) => setConfirmar(e.target.value)}
          autoComplete="new-password"
          erro={erroConfirmar}
          required
        />
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Criando…" : "Criar conta"}
        </button>
      </form>
      <p>
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
    </section>
  );
}