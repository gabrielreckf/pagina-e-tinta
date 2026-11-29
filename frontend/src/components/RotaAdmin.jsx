import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RotaAdmin() {
  const { usuario, carregandoSessao } = useAuth();
  const location = useLocation();

  if (carregandoSessao) {
    return (
      <p className="estado-tela" aria-busy="true">
        Carregando…
      </p>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (usuario.papel !== "admin") {
    return (
      <>
        <h1>Sem permissão</h1>
        <p>Você não pode acessar a área de pedidos.</p>
      </>
    );
  }

  return <Outlet />;
}