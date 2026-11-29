import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Layout() {
  const { usuario, carregandoSessao, logout } = useAuth();
  const { quantidadeItens } = useCart();
  const navigate = useNavigate();

  function aoSair() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <>
      <header className={usuario?.papel === "admin" ? "topo topo-admin" : "topo"}>
        <Link to="/" className="marca">
          Página & Tinta
        </Link>
        <nav className="nav-principal" aria-label="Principal">
          <NavLink to="/" end>Catálogo</NavLink>
          {!carregandoSessao && usuario && usuario.papel !== "admin" && (
            <NavLink to="/meus-pedidos">Meus pedidos</NavLink>
          )}
          {!carregandoSessao && usuario?.papel === "admin" ? (
            <>
              <NavLink to="/admin/categorias">Categorias</NavLink>
              <NavLink to="/admin/produtos">Livros</NavLink>
              <NavLink to="/admin/cupons">Cupons</NavLink>
              <NavLink to="/admin/pedidos">Pedidos</NavLink>
            </>
          ) : null}
        </nav>
        <nav className="nav-conta" aria-label="Conta e carrinho">
          {!carregandoSessao && !usuario ? (
            <NavLink to="/login">Entrar</NavLink>
          ) : null}
          <NavLink className="nav-sacola" to="/carrinho">
            <span className="icone-sacola" aria-hidden="true" />
            Carrinho
            {quantidadeItens > 0 ? ` (${quantidadeItens})` : ""}
          </NavLink>
          {!carregandoSessao && usuario?.papel === "admin" ? (
            <NavLink to="/admin/painel">Painel</NavLink>
          ) : null}
          {!carregandoSessao && usuario ? (
            <>
              <NavLink to="/perfil">{usuario.nome}</NavLink>
              <button type="button" className="link-botao" onClick={aoSair}>
                Sair
              </button>
            </>
          ) : null}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="rodape">
        <div className="rodape-texto">
          <p className="rodape-marca">Página &amp; Tinta</p>
          <p>Livros físicos, um pedido de cada vez.</p>
          <address className="rodape-dados">
            <span>Rua das Palmeiras, 128 — Bosque da Leitura, Campinas — SP</span>
            <span>Segunda a sexta, 9h às 19h · Sábado, 9h às 14h</span>
            <span>
              <a href="mailto:contato@paginaetinta.com.br">contato@paginaetinta.com.br</a>
              {" · "}
              <a href="tel:+551933774821">(19) 3377-4821</a>
            </span>
          </address>
        </div>
        <div className="rodape-livros" aria-hidden="true">
          <i /><i /><i />
        </div>
      </footer>
    </>
  );
}