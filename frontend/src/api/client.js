const base = import.meta.env.VITE_API_URL;

async function lerCorpo(resposta) {
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const erro = new Error(dados.mensagem || "Falha na requisição.");
    erro.codigo = dados.codigo;
    erro.status = resposta.status;
    throw erro;
  }
  return dados;
}

export async function api(path, { method = "GET", body, token } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const resposta = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (resposta.status === 204) return null;
  return lerCorpo(resposta);
}

export async function apiArquivo(path, { arquivo, token } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const corpo = new FormData();
  corpo.append("arquivo", arquivo);
  const resposta = await fetch(`${base}${path}`, {
    method: "POST",
    headers,
    body: corpo,
  });
  return lerCorpo(resposta);
}