from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import CHAR, BigInteger, CheckConstraint, ForeignKey, SmallInteger, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin
from app.models.workout_exercise import WorkoutExercise

if TYPE_CHECKING:
    from app.models.user import User

WORKOUT_LEVELS = ("beginner", "intermediate", "advanced")


class Workout(TimestampMixin, Base):
    __tablename__ = "workouts"
    __table_args__ = (
        UniqueConstraint("user_id", "letter"),
        CheckConstraint("letter ~ '^[A-Z]$'", name="letter_check"),
        CheckConstraint("level IN ('beginner', 'intermediate', 'advanced')", name="level_check"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"))
    letter: Mapped[str] = mapped_column(CHAR(1))
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text)
    level: Mapped[str] = mapped_column(String(15), default="intermediate", server_default="intermediate")
    estimated_minutes: Mapped[int] = mapped_column(SmallInteger)
    image_url: Mapped[str | None] = mapped_column(String(500))

    user: Mapped[User] = relationship(back_populates="workouts")
    workout_exercises: Mapped[list[WorkoutExercise]] = relationship(
        back_populates="workout", cascade="all, delete-orphan", order_by=WorkoutExercise.position, passive_deletes=True
    )
