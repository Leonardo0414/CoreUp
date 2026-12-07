from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, SmallInteger, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.exercise import Exercise
    from app.models.workout import Workout


class WorkoutExercise(TimestampMixin, Base):
    """Prescrição de um exercício dentro de um treino (séries, faixa de reps, descanso)."""

    __tablename__ = "workout_exercises"
    __table_args__ = (
        UniqueConstraint("workout_id", "position"),
        UniqueConstraint("workout_id", "exercise_id"),
        CheckConstraint("sets BETWEEN 1 AND 10", name="sets_check"),
        CheckConstraint("reps_min <= reps_max", name="reps_check"),
        CheckConstraint("rest_seconds BETWEEN 0 AND 600", name="rest_seconds_check"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    workout_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("workouts.id", ondelete="CASCADE"))
    exercise_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("exercises.id", ondelete="RESTRICT"), index=True)
    position: Mapped[int] = mapped_column(SmallInteger)
    sets: Mapped[int] = mapped_column(SmallInteger)
    reps_min: Mapped[int] = mapped_column(SmallInteger)
    reps_max: Mapped[int] = mapped_column(SmallInteger)
    rest_seconds: Mapped[int] = mapped_column(SmallInteger, default=60, server_default="60")

    workout: Mapped[Workout] = relationship(back_populates="workout_exercises")
    exercise: Mapped[Exercise] = relationship(back_populates="workout_exercises")
