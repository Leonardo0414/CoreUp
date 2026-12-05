from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, Boolean, CheckConstraint, Date, ForeignKey, Numeric, SmallInteger, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User

GENDERS = ("female", "male", "not_informed")


class Profile(TimestampMixin, Base):
    __tablename__ = "profiles"
    __table_args__ = (
        CheckConstraint("gender IN ('female', 'male', 'not_informed')", name="gender_check"),
        CheckConstraint("height_m BETWEEN 1.00 AND 2.50", name="height_m_check"),
        CheckConstraint("daily_calorie_goal BETWEEN 1000 AND 6000", name="daily_calorie_goal_check"),
        CheckConstraint("weekly_workout_goal BETWEEN 1 AND 14", name="weekly_workout_goal_check"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    gender: Mapped[str] = mapped_column(String(20), default="not_informed", server_default="not_informed")
    birth_date: Mapped[date | None] = mapped_column(Date)
    location: Mapped[str | None] = mapped_column(String(150))
    height_m: Mapped[Decimal | None] = mapped_column(Numeric(3, 2))
    training_plan: Mapped[str | None] = mapped_column(String(60))
    is_premium: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    daily_calorie_goal: Mapped[int] = mapped_column(SmallInteger, default=2000, server_default="2000")
    weekly_workout_goal: Mapped[int] = mapped_column(SmallInteger, default=5, server_default="5")
    avatar_url: Mapped[str | None] = mapped_column(String(500))

    user: Mapped[User] = relationship(back_populates="profile")
