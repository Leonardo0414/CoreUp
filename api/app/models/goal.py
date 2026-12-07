from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, Boolean, CheckConstraint, Date, ForeignKey, Index, Numeric, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import Timestamp, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User

GOAL_TYPES = ("gain_muscle", "lose_weight", "lose_fat", "improve_conditioning", "maintain_health", "custom")

# GoalType::label() do Laravel.
GOAL_LABELS = {
    "gain_muscle": "Ganhar massa muscular",
    "lose_weight": "Emagrecer",
    "lose_fat": "Perder gordura",
    "improve_conditioning": "Melhorar o condicionamento físico",
    "maintain_health": "Manter a saúde",
    "custom": "Meta personalizada",
}


class Goal(TimestampMixin, Base):
    __tablename__ = "goals"
    __table_args__ = (
        CheckConstraint(
            "type IN ('gain_muscle', 'lose_weight', 'lose_fat', 'improve_conditioning', 'maintain_health', 'custom')",
            name="type_check",
        ),
        CheckConstraint(
            "(is_continuous AND due_date IS NULL) OR (NOT is_continuous AND due_date IS NOT NULL)",
            name="due_date_check",
        ),
        Index("goals_user_id_primary_unique", "user_id", unique=True, postgresql_where=text("is_primary")),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(100))
    type: Mapped[str] = mapped_column(String(30), default="custom", server_default="custom")
    target_value: Mapped[Decimal | None] = mapped_column(Numeric(6, 1))
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    is_continuous: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    due_date: Mapped[date | None] = mapped_column(Date)
    achieved_at: Mapped[datetime | None] = mapped_column(Timestamp)

    user: Mapped[User] = relationship(back_populates="goals")
