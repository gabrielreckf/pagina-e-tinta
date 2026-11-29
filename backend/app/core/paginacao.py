from app.core.errors import ErroAPI


def validar_paginacao(pagina: int, por_pagina: int) -> None:
    if pagina < 1 or por_pagina < 1 or por_pagina > 50:
        raise ErroAPI(422, "DADOS_INVALIDOS", "Página inválida.")
