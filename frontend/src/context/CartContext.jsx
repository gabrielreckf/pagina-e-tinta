import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

function chaveCarrinho(usuarioId) {
  return `pagina_tinta_carrinho_${usuarioId}`;
}

function lerCarrinho(usuarioId) {
  try {
    const texto = sessionStorage.getItem(chaveCarrinho(usuarioId));
    const lista = texto ? JSON.parse(texto) : [];
    if (!Array.isArray(lista)) return [];
    return lista.filter(
      (item) =>
        item &&
        Number.isInteger(item.produto_id) &&
        typeof item.nome === "string" &&
        Number.isFinite(item.preco) &&
        Number.isInteger(item.quantidade) &&
        item.quantidade > 0 &&
        Number.isInteger(item.estoque)
    );
  } catch {
    return [];
  }
}

function precoNumerico(preco) {
  return typeof preco === "number" ? preco : parseFloat(preco);
}

export function CartProvider({ children }) {
  const { usuario, carregandoSessao } = useAuth();
  const [itens, setItens] = useState([]);
  const [pronto, setPronto] = useState(false);
  const donoId = useRef(null);
  const restaurando = useRef(false);
  const usuarioId = usuario?.id ?? null;

  useEffect(() => {
    if (carregandoSessao) return;
    if (!usuarioId) {
      setPronto(true);
      return;
    }
    restaurando.current = true;
    setItens((atual) => {
      const veioDoVisitante = donoId.current == null && atual.length > 0;
      if (veioDoVisitante) {
        sessionStorage.setItem(chaveCarrinho(usuarioId), JSON.stringify(atual));
        donoId.current = usuarioId;
        return atual;
      }
      if (donoId.current === usuarioId && atual.length > 0) {
        return atual;
      }
      donoId.current = usuarioId;
      return lerCarrinho(usuarioId);
    });
    setPronto(true);
  }, [usuarioId, carregandoSessao]);

  useEffect(() => {
    if (!pronto || !usuarioId || donoId.current !== usuarioId) return;
    if (restaurando.current) {
      restaurando.current = false;
      return;
    }
    sessionStorage.setItem(chaveCarrinho(usuarioId), JSON.stringify(itens));
  }, [itens, usuarioId, pronto]);

  const adicionar = useCallback((produto, quantidade) => {
    const qtd = Number(quantidade);
    if (!produto.ativo || produto.estoque <= 0) {
      return { ok: false, motivo: "indisponivel" };
    }
    if (!Number.isInteger(qtd) || qtd <= 0) {
      return { ok: false, motivo: "quantidade" };
    }

    const atual = itens.find((item) => item.produto_id === produto.id);
    const novaQtd = (atual?.quantidade ?? 0) + qtd;
    if (novaQtd > produto.estoque) {
      return { ok: false, motivo: "estoque" };
    }

    const preco = precoNumerico(produto.preco);
    setItens((lista) => {
      const indice = lista.findIndex((item) => item.produto_id === produto.id);
      if (indice >= 0) {
        const copia = [...lista];
        copia[indice] = {
          ...copia[indice],
          quantidade: (copia[indice].quantidade ?? 0) + qtd,
          estoque: produto.estoque,
          preco,
        };
        return copia;
      }
      return [
        ...lista,
        {
          produto_id: produto.id,
          nome: produto.nome,
          preco,
          quantidade: qtd,
          estoque: produto.estoque,
        },
      ];
    });
    return { ok: true };
  }, [itens]);

  const alterarQuantidade = useCallback((produtoId, quantidade) => {
    const qtd = Number(quantidade);
    if (!Number.isInteger(qtd) || qtd < 0) {
      return false;
    }
    if (qtd === 0) {
      setItens((lista) => lista.filter((item) => item.produto_id !== produtoId));
      return true;
    }
    const atual = itens.find((item) => item.produto_id === produtoId);
    if (!atual || qtd > atual.estoque) {
      return false;
    }
    setItens((lista) =>
      lista.map((item) =>
        item.produto_id === produtoId ? { ...item, quantidade: qtd } : item
      )
    );
    return true;
  }, [itens]);

  const remover = useCallback((produtoId) => {
    setItens((lista) => lista.filter((i) => i.produto_id !== produtoId));
  }, []);

  const limpar = useCallback(() => {
    setItens([]);
  }, []);

  const totalEstimado = useMemo(
    () => itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0),
    [itens]
  );

  const quantidadeItens = useMemo(
    () => itens.reduce((soma, item) => soma + item.quantidade, 0),
    [itens]
  );

  const valor = useMemo(
    () => ({
      itens,
      adicionar,
      alterarQuantidade,
      remover,
      limpar,
      totalEstimado,
      quantidadeItens,
    }),
    [itens, adicionar, alterarQuantidade, remover, limpar, totalEstimado, quantidadeItens]
  );

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart deve ser usado dentro de CartProvider.");
  }
  return ctx;
}