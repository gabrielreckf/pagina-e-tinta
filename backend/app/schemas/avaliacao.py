from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.produto import ProdutoResposta


class AvaliacaoResposta(BaseModel):
    id: int
    nota: int
    comentario: str
    criado_em: datetime
    autor_nome: str


class AvaliacaoCriarEntrada(BaseModel):
    nota: int = Field(examples=[5], ge=1, le=5)
    comentario: str = Field(examples=["Leitura boa, chegou inteiro."])

    model_config = ConfigDict(
        extra="ignore",
        json_schema_extra={
            "examples": [{"nota": 5, "comentario": "Leitura boa, chegou inteiro."}]
        },
    )

    @field_validator("comentario")
    @classmethod
    def validar_comentario(cls, valor: str) -> str:
        texto = valor.strip()
        if len(texto) < 1 or len(texto) > 500:
            raise ValueError("Comentário inválido.")
        return texto


class ProdutoDetalheResposta(ProdutoResposta):
    avaliacoes: list[AvaliacaoResposta]
    pode_avaliar: bool
    ja_avaliou: bool
    relacionados: list[ProdutoResposta] = Field(default_factory=list)
    comprados_juntos: list[ProdutoResposta] = Field(default_factory=list)


def montar_avaliacao(avaliacao) -> AvaliacaoResposta:
    return AvaliacaoResposta(
        id=avaliacao.id,
        nota=avaliacao.nota,
        comentario=avaliacao.comentario,
        criado_em=avaliacao.criado_em,
        autor_nome=avaliacao.usuario.nome,
    )
