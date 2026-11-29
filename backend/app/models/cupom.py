from datetime import datetime
from decimal import Decimal

from sqlalchemy import Boolean, CheckConstraint, DateTime, Identity, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Cupom(Base):
    __tablename__ = "cupom"
    __table_args__ = (
        CheckConstraint(
            "percentual > 0 AND percentual <= 100",
            name="ck_cupom_percentual",
        ),
        CheckConstraint("valido_ate > valido_de", name="ck_cupom_periodo"),
        CheckConstraint("limite_uso > 0", name="ck_cupom_limite"),
        CheckConstraint("usos >= 0 AND usos <= limite_uso", name="ck_cupom_usos"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    codigo: Mapped[str] = mapped_column(String(30), nullable=False, unique=True)
    percentual: Mapped[Decimal] = mapped_column(Numeric(5, 2), nullable=False)
    valido_de: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    valido_ate: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    limite_uso: Mapped[int] = mapped_column(Integer, nullable=False)
    usos: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    ativo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    pedidos: Mapped[list["Pedido"]] = relationship(back_populates="cupom")
