from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class ErroAPI(Exception):
    def __init__(self, status: int, codigo: str, mensagem: str) -> None:
        self.status = status
        self.codigo = codigo
        self.mensagem = mensagem
        super().__init__(mensagem)


def registrar_erros(app: FastAPI) -> None:
    @app.exception_handler(ErroAPI)
    async def erro_api(_request, exc: ErroAPI) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status,
            content={"codigo": exc.codigo, "mensagem": exc.mensagem},
        )

    @app.exception_handler(RequestValidationError)
    async def dados_invalidos(_request, exc: RequestValidationError) -> JSONResponse:
        erros = exc.errors()
        campo = erros[0].get("loc", ["corpo"])[-1] if erros else "corpo"
        return JSONResponse(
            status_code=422,
            content={"codigo": "DADOS_INVALIDOS", "mensagem": f"Campo inválido: {campo}."},
        )
