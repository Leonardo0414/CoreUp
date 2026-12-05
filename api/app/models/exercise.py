from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, Boolean, CheckConstraint, SmallInteger, String, Text, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin
from app.models.exercise_muscle_group import ExerciseMuscleGroup

if TYPE_CHECKING:
    from app.models.workout_exercise import WorkoutExercise

EXERCISE_UNITS = ("reps", "seconds")


class Exercise(TimestampMixin, Base):
    __tablename__ = "exercises"
    __table_args__ = (
        CheckConstraint("unit IN ('reps', 'seconds')", name="unit_check"),
        CheckConstraint("suggested_sets_min <= suggested_sets_max", name="suggested_sets_check"),
        CheckConstraint("suggested_reps_min <= suggested_reps_max", name="suggested_reps_check"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    name: Mapped[str] = mapped_column(String(100), index=True)
    description: Mapped[str | None] = mapped_column(Text)
    unit: Mapped[str] = mapped_column(String(10), default="reps", server_default="reps")
    suggested_sets_min: Mapped[int] = mapped_column(SmallInteger, default=3, server_default="3")
    suggested_sets_max: Mapped[int] = mapped_column(SmallInteger, default=4, server_default="4")
    suggested_reps_min: Mapped[int] = mapped_column(SmallInteger, default=8, server_default="8")
    suggested_reps_max: Mapped[int] = mapped_column(SmallInteger, default=12, server_default="12")
    tips: Mapped[list[str]] = mapped_column(JSONB, default=list, server_default=text("'[]'::jsonb"))
    thumbnail_url: Mapped[str | None] = mapped_column(String(500))
    female_image_url: Mapped[str | None] = mapped_column(String(500))
    male_image_url: Mapped[str | None] = mapped_column(String(500))
    female_video_url: Mapped[str | None] = mapped_column(String(500))
    male_video_url: Mapped[str | None] = mapped_column(String(500))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")

    # Ordenado como no Laravel: role (primary antes de secondary) e position.
    muscle_links: Mapped[list[ExerciseMuscleGroup]] = relationship(
        back_populates="exercise",
        cascade="all, delete-orphan",
        order_by=(ExerciseMuscleGroup.role, ExerciseMuscleGroup.position),
        lazy="selectin",
    )
    workout_exercises: Mapped[list[WorkoutExercise]] = relationship(back_populates="exercise")
