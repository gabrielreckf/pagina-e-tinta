from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Identity, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Avaliacao(Base):
    __tablename__ = "avaliacao"
    __table_args__ = (
        CheckConstraint("nota >= 1 AND nota <= 5", name="ck_avaliacao_nota"),
        CheckConstraint(
            "char_length(comentario) BETWEEN 1 AND 500",
            name="ck_avaliacao_comentario",
        ),
        UniqueConstraint("usuario_id", "produto_id", name="uq_avaliacao_usuario_produto"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuario.id", ondelete="RESTRICT"), nullable=False
    )
    produto_id: Mapped[int] = mapped_column(
        ForeignKey("produto.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    nota: Mapped[int] = mapped_column(Integer, nullable=False)
    comentario: Mapped[str] = mapped_column(String(500), nullable=False)
    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    usuario: Mapped["Usuario"] = relationship()
    produto: Mapped["Produto"] = relationship()
