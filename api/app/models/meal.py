from __future__ import annotations

from datetime import date, time
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, Date, ForeignKey, Index, Numeric, SmallInteger, String
from sqlalchemy.dialects.postgresql import TIME
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User

MEAL_TYPES = ("breakfast", "morning_snack", "lunch", "afternoon_snack", "dinner", "supper")


class Meal(TimestampMixin, Base):
    __tablename__ = "meals"
    __table_args__ = (
        Index("meals_user_id_eaten_on_index", "user_id", "eaten_on"),
        CheckConstraint(
            "type IN ('breakfast', 'morning_snack', 'lunch', 'afternoon_snack', 'dinner', 'supper')", name="type_check"
        ),
        CheckConstraint("calories BETWEEN 1 AND 5000", name="calories_check"),
        CheckConstraint(
            "protein_g BETWEEN 0 AND 1000 AND carbs_g BETWEEN 0 AND 1000 AND fat_g BETWEEN 0 AND 1000",
            name="macros_check",
        ),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"))
    type: Mapped[str] = mapped_column(String(20))
    eaten_on: Mapped[date] = mapped_column(Date)
    eaten_at: Mapped[time] = mapped_column(TIME(precision=0))
    description: Mapped[str | None] = mapped_column(String(255))
    calories: Mapped[int] = mapped_column(SmallInteger)
    protein_g: Mapped[Decimal] = mapped_column(Numeric(5, 1), default=Decimal("0"), server_default="0")
    carbs_g: Mapped[Decimal] = mapped_column(Numeric(5, 1), default=Decimal("0"), server_default="0")
    fat_g: Mapped[Decimal] = mapped_column(Numeric(5, 1), default=Decimal("0"), server_default="0")
    image_url: Mapped[str | None] = mapped_column(String(500))

    user: Mapped[User] = relationship(back_populates="meals")
