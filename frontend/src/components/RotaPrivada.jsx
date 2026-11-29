import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RotaPrivada() {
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

  return <Outlet />;
}