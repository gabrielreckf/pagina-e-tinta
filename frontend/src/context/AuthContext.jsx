import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client.js";

const CHAVE_TOKEN = "pagina_tinta_token";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(() => sessionStorage.getItem(CHAVE_TOKEN));
  const [carregandoSessao, setCarregandoSessao] = useState(!!sessionStorage.getItem(CHAVE_TOKEN));

  useEffect(() => {
    if (!token) {
      setCarregandoSessao(false);
      return;
    }
    let cancelado = false;
    (async () => {
      try {
        const dados = await api("/usuarios/me", { token });
        if (!cancelado) {
          setUsuario(dados);
        }
      } catch (erro) {
        if (!cancelado && erro.status === 401) {
          sessionStorage.removeItem(CHAVE_TOKEN);
          setToken(null);
          setUsuario(null);
        }
      } finally {
        if (!cancelado) {
          setCarregandoSessao(false);
        }
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [token]);

  const login = useCallback(async (email, senha) => {
    const dados = await api("/auth/login", {
      method: "POST",
      body: { email, senha },
    });
    sessionStorage.setItem(CHAVE_TOKEN, dados.access_token);
    setToken(dados.access_token);
    setUsuario(dados.usuario);
    return dados.usuario;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(CHAVE_TOKEN);
    setToken(null);
    setUsuario(null);
  }, []);

  const registrar = useCallback(async (nome, email, senha) => {
    return api("/auth/registro", {
      method: "POST",
      body: { nome, email, senha },
    });
  }, []);

  const atualizarPerfil = useCallback(
    async ({ nome, senhaAtual, senhaNova }) => {
      const body = { nome };
      const senhaNovaTrim = (senhaNova ?? "").trim();
      if (senhaNovaTrim !== "") {
        body.senha_atual = senhaAtual;
        body.senha_nova = senhaNova;
      }
      const dados = await api("/usuarios/me", {
        method: "PUT",
        body,
        token,
      });
      setUsuario(dados);
      return dados;
    },
    [token]
  );

  const valor = useMemo(
    () => ({
      usuario,
      token,
      carregandoSessao,
      login,
      logout,
      registrar,
      atualizarPerfil,
    }),
    [usuario, token, carregandoSessao, login, logout, registrar, atualizarPerfil]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return ctx;
}