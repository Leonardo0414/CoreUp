from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, Boolean, ForeignKey, Numeric, SmallInteger, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.exercise import Exercise
    from app.models.workout_session import WorkoutSession


class WorkoutSessionExercise(TimestampMixin, Base):
    __tablename__ = "workout_session_exercises"
    __table_args__ = (UniqueConstraint("workout_session_id", "exercise_id"),)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    workout_session_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("workout_sessions.id", ondelete="CASCADE"))
    exercise_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("exercises.id", ondelete="RESTRICT"))
    position: Mapped[int] = mapped_column(SmallInteger)
    completed: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    sets: Mapped[int] = mapped_column(SmallInteger)
    reps: Mapped[int] = mapped_column(SmallInteger)
    load_kg: Mapped[Decimal | None] = mapped_column(Numeric(5, 1))

    workout_session: Mapped[WorkoutSession] = relationship(back_populates="workout_session_exercises")
    exercise: Mapped[Exercise] = relationship()
