from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, Date, ForeignKey, SmallInteger, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import Timestamp, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.workout import Workout

ACTIVITY_TYPES = ("workout", "cardio", "diet", "rest")


class PlannedActivity(TimestampMixin, Base):
    __tablename__ = "planned_activities"
    __table_args__ = (
        UniqueConstraint("user_id", "date", "type"),
        CheckConstraint("type IN ('workout', 'cardio', 'diet', 'rest')", name="type_check"),
        CheckConstraint("(type = 'workout') = (workout_id IS NOT NULL)", name="workout_id_check"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"))
    date: Mapped[dt.date] = mapped_column(Date)
    type: Mapped[str] = mapped_column(String(10))
    workout_id: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("workouts.id", ondelete="CASCADE"))
    duration_minutes: Mapped[int | None] = mapped_column(SmallInteger)
    completed_at: Mapped[dt.datetime | None] = mapped_column(Timestamp)

    user: Mapped[User] = relationship(back_populates="planned_activities")
    workout: Mapped[Workout | None] = relationship()
