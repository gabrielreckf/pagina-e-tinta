from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile

from app.core.errors import ErroAPI

PASTA_CAPAS = Path(__file__).resolve().parents[2] / "uploads" / "capas"
MAX_BYTES = 2 * 1024 * 1024
EXTENSOES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


async def salvar_capa(arquivo: UploadFile, base_url: str) -> str:
    tipo = (arquivo.content_type or "").split(";")[0].strip().lower()
    extensao = EXTENSOES.get(tipo)
    if extensao is None:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Use uma imagem JPG, PNG ou WebP.")
    conteudo = await arquivo.read()
    if not conteudo:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Arquivo de imagem vazio.")
    if len(conteudo) > MAX_BYTES:
        raise ErroAPI(422, "DADOS_INVALIDOS", "A imagem passa de 2 MB.")
    PASTA_CAPAS.mkdir(parents=True, exist_ok=True)
    nome = f"{uuid4().hex}{extensao}"
    (PASTA_CAPAS / nome).write_bytes(conteudo)
    return f"{base_url.rstrip('/')}/uploads/capas/{nome}"
