from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Identity, Integer, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Pedido(Base):
    __tablename__ = "pedido"
    __table_args__ = (
        CheckConstraint(
            "status IN ('aguardando_pagamento', 'pago', 'enviado', 'entregue', 'cancelado')",
            name="ck_pedido_status",
        ),
        CheckConstraint("valor_total > 0", name="ck_pedido_total"),
        CheckConstraint("valor_desconto >= 0", name="ck_pedido_desconto"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuario.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    valor_total: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    valor_desconto: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False, server_default="0", default=Decimal("0.00")
    )
    cupom_id: Mapped[int | None] = mapped_column(
        ForeignKey("cupom.id", ondelete="RESTRICT"), nullable=True, index=True
    )
    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    usuario: Mapped["Usuario"] = relationship(back_populates="pedidos")
    itens: Mapped[list["ItemPedido"]] = relationship(back_populates="pedido")
    cupom: Mapped["Cupom | None"] = relationship(back_populates="pedidos")
