import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import RotaAdmin from "./components/RotaAdmin.jsx";
import RotaPrivada from "./components/RotaPrivada.jsx";
import AdminCategoriasPage from "./pages/admin/AdminCategoriasPage.jsx";
import AdminCuponsPage from "./pages/admin/AdminCuponsPage.jsx";
import AdminPainelPage from "./pages/admin/AdminPainelPage.jsx";
import AdminPedidosPage from "./pages/admin/AdminPedidosPage.jsx";
import AdminProdutosPage from "./pages/admin/AdminProdutosPage.jsx";
import CadastroPage from "./pages/CadastroPage.jsx";
import CarrinhoPage from "./pages/CarrinhoPage.jsx";
import CatalogoPage from "./pages/CatalogoPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MeusPedidosPage from "./pages/MeusPedidosPage.jsx";
import PerfilPage from "./pages/PerfilPage.jsx";
import ProdutoDetalhePage from "./pages/ProdutoDetalhePage.jsx";

export default function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<CatalogoPage />} />
              <Route path="/produtos/:id" element={<ProdutoDetalhePage />} />
              <Route path="/carrinho" element={<CarrinhoPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/cadastro" element={<CadastroPage />} />
              <Route element={<RotaPrivada />}>
                <Route path="/meus-pedidos" element={<MeusPedidosPage />} />
                <Route path="/perfil" element={<PerfilPage />} />
              </Route>
              <Route element={<RotaAdmin />}>
                <Route path="/admin/painel" element={<AdminPainelPage />} />
                <Route path="/admin/categorias" element={<AdminCategoriasPage />} />
                <Route path="/admin/produtos" element={<AdminProdutosPage />} />
                <Route path="/admin/cupons" element={<AdminCuponsPage />} />
                <Route path="/admin/pedidos" element={<AdminPedidosPage />} />
              </Route>
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}