from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import app.models  # noqa: F401
from app.core.config import settings
from app.core.errors import registrar_erros
from app.routers import auth, categorias, cupons, painel, pedidos, produtos, usuarios
from app.services.capa_service import PASTA_CAPAS

app = FastAPI(title="Página & Tinta", version="0.1.0")
registrar_erros(app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origens_cors,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(categorias.router)
app.include_router(produtos.router)
app.include_router(pedidos.router)
app.include_router(painel.router)
app.include_router(cupons.router)

PASTA_CAPAS.mkdir(parents=True, exist_ok=True)
app.mount(
    "/uploads",
    StaticFiles(directory=Path(PASTA_CAPAS).parent),
    name="uploads",
)
