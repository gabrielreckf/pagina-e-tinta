import Campo from "./Campo.jsx";

const vazio = {
  nome: "",
  descricao: "",
  preco: "",
  estoque: "0",
  imagem_url: "",
  categoria_id: "",
  ativo: true,
};

export function estadoInicialProduto(produto) {
  if (!produto) {
    return { ...vazio };
  }
  return {
    nome: produto.nome,
    descricao: produto.descricao,
    preco: produto.preco,
    estoque: String(produto.estoque),
    imagem_url: produto.imagem_url || "",
    categoria_id: String(produto.categoria_id),
    ativo: produto.ativo,
  };
}

export default function FormProduto({
  titulo,
  valores,
  onChange,
  categorias,
  erros = {},
  onSubmit,
  onCancelar,
  enviando,
  enviandoCapa,
  onArquivoCapa,
  textoBotao,
}) {
  return (
    <form className="form-admin-livro formulario-auth" onSubmit={onSubmit}>
      <h2 className="form-admin-titulo">{titulo}</h2>
      <Campo
        id="produto-nome"
        label="Título"
        valor={valores.nome}
        onChange={(e) => onChange("nome", e.target.value)}
        erro={erros.nome}
        required
      />
      <div className="campo">
        <label htmlFor="produto-descricao">Descrição</label>
        <textarea
          id="produto-descricao"
          className={
            erros.descricao ? "campo-input campo-input-erro" : "campo-input"
          }
          rows={4}
          value={valores.descricao}
          onChange={(e) => onChange("descricao", e.target.value)}
          aria-invalid={erros.descricao ? true : undefined}
          required
        />
        {erros.descricao ? (
          <p className="campo-erro">{erros.descricao}</p>
        ) : null}
      </div>
      <Campo
        id="produto-preco"
        label="Preço (R$)"
        tipo="number"
        min="0.01"
        step="any"
        valor={valores.preco}
        onChange={(e) => onChange("preco", e.target.value)}
        erro={erros.preco}
        required
      />
      <Campo
        id="produto-estoque"
        label="Estoque"
        tipo="number"
        min="0"
        step="1"
        valor={valores.estoque}
        onChange={(e) => onChange("estoque", e.target.value)}
        erro={erros.estoque}
        required
      />
      <div className="campo">
        <span className="rotulo-campo">Capa</span>
        {valores.imagem_url ? (
          <img
            className="preview-capa"
            src={valores.imagem_url}
            alt="Prévia da capa do livro"
          />
        ) : (
          <p className="capa-vazia">Sem capa.</p>
        )}
        <label className="botao botao-secundario botao-arquivo" htmlFor="produto-arquivo">
          {enviandoCapa ? "Enviando imagem..." : "Adicionar imagem"}
        </label>
        <input
          id="produto-arquivo"
          className="input-arquivo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={enviando || enviandoCapa}
          onChange={(evento) => {
            const arquivo = evento.target.files?.[0];
            evento.target.value = "";
            if (arquivo) onArquivoCapa(arquivo);
          }}
        />
        {valores.imagem_url ? (
          <button
            type="button"
            className="botao botao-secundario"
            disabled={enviando || enviandoCapa}
            onClick={() => onChange("imagem_url", "")}
          >
            Remover capa
          </button>
        ) : null}
        {erros.imagem_url ? <p className="campo-erro">{erros.imagem_url}</p> : null}
      </div>
      <div className="campo">
        <label htmlFor="produto-categoria">Categoria</label>
        <select
          id="produto-categoria"
          className={
            erros.categoria_id ? "campo-input campo-input-erro" : "campo-input"
          }
          value={valores.categoria_id}
          onChange={(e) => onChange("categoria_id", e.target.value)}
          required
        >
          <option value="">Selecione</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nome}
              {!cat.ativo ? " (inativa)" : ""}
            </option>
          ))}
        </select>
        {erros.categoria_id ? (
          <p className="campo-erro">{erros.categoria_id}</p>
        ) : null}
      </div>
      <div className="campo campo-checkbox">
        <input
          id="produto-ativo"
          type="checkbox"
          checked={valores.ativo}
          onChange={(e) => onChange("ativo", e.target.checked)}
        />
        <label htmlFor="produto-ativo">Livro ativo no catálogo</label>
      </div>
      <div className="acoes-form-admin">
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Salvando..." : textoBotao}
        </button>
        {onCancelar ? (
          <button
            type="button"
            className="botao-cancelar"
            onClick={onCancelar}
            disabled={enviando}
          >
            Cancelar
          </button>
        ) : null}
      </div>
    </form>
  );
}