from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, SmallInteger, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.workout import Workout


class RoutineActivity(TimestampMixin, Base):
    """Rotina semanal padrão (weekday ISO 1=segunda … 7=domingo)."""

    __tablename__ = "routine_activities"
    __table_args__ = (
        UniqueConstraint("user_id", "weekday", "type"),
        CheckConstraint("weekday BETWEEN 1 AND 7", name="weekday_check"),
        CheckConstraint("type IN ('workout', 'cardio', 'diet', 'rest')", name="type_check"),
        CheckConstraint("(type = 'workout') = (workout_id IS NOT NULL)", name="workout_id_check"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"))
    weekday: Mapped[int] = mapped_column(SmallInteger)
    type: Mapped[str] = mapped_column(String(10))
    workout_id: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("workouts.id", ondelete="CASCADE"))
    duration_minutes: Mapped[int | None] = mapped_column(SmallInteger)

    user: Mapped[User] = relationship(back_populates="routine_activities")
    workout: Mapped[Workout | None] = relationship()
