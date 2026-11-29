import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Aviso from "../components/Aviso.jsx";
import Campo from "../components/Campo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const avisoInicial = location.state?.aviso;

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar(evento) {
    evento.preventDefault();
    setErroGeral("");
    setEnviando(true);
    try {
      await login(email, senha);
      const destino = location.state?.from || "/";
      navigate(destino, { replace: true });
    } catch (erro) {
      setErroGeral(erro.message || "E-mail ou senha inválidos.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="ficha-leitor">
      <h1>Entrar</h1>
      {avisoInicial ? <Aviso tipo="sucesso">{avisoInicial}</Aviso> : null}
      {erroGeral ? <Aviso tipo="erro">{erroGeral}</Aviso> : null}
      <form className="formulario-auth" onSubmit={aoEnviar}>
        <Campo
          id="login-email"
          label="E-mail"
          tipo="email"
          valor={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <Campo
          id="login-senha"
          label="Senha"
          tipo="password"
          valor={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoComplete="current-password"
          required
        />
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
      <p>
        Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
      </p>
    </section>
  );
}