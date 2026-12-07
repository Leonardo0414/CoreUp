from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, Date, ForeignKey, Numeric, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class BodyMeasurement(TimestampMixin, Base):
    __tablename__ = "body_measurements"
    __table_args__ = (
        UniqueConstraint("user_id", "measured_at"),
        CheckConstraint("weight_kg BETWEEN 30.0 AND 300.0", name="weight_kg_check"),
        CheckConstraint("waist_cm BETWEEN 40 AND 200", name="waist_cm_check"),
        CheckConstraint("arm_cm BETWEEN 15 AND 70", name="arm_cm_check"),
        CheckConstraint("thigh_cm BETWEEN 25 AND 100", name="thigh_cm_check"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"))
    measured_at: Mapped[date] = mapped_column(Date)
    weight_kg: Mapped[Decimal] = mapped_column(Numeric(4, 1))
    waist_cm: Mapped[Decimal | None] = mapped_column(Numeric(4, 1))
    arm_cm: Mapped[Decimal | None] = mapped_column(Numeric(4, 1))
    thigh_cm: Mapped[Decimal | None] = mapped_column(Numeric(4, 1))

    user: Mapped[User] = relationship(back_populates="body_measurements")
