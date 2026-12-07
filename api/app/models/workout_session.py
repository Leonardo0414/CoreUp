from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, Index, Numeric, SmallInteger, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import Timestamp, TimestampMixin
from app.models.workout_session_exercise import WorkoutSessionExercise

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.workout import Workout

SESSION_STATUSES = ("in_progress", "completed", "canceled")


class WorkoutSession(TimestampMixin, Base):
    __tablename__ = "workout_sessions"
    __table_args__ = (
        Index("workout_sessions_user_id_started_at_index", "user_id", "started_at"),
        CheckConstraint("status IN ('in_progress', 'completed', 'canceled')", name="status_check"),
        Index(
            "workout_sessions_user_id_in_progress_unique",
            "user_id",
            unique=True,
            postgresql_where=text("status = 'in_progress'"),
        ),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"))
    workout_id: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("workouts.id", ondelete="SET NULL"))
    workout_name: Mapped[str] = mapped_column(String(120))
    status: Mapped[str] = mapped_column(String(15), default="in_progress", server_default="in_progress")
    started_at: Mapped[datetime] = mapped_column(Timestamp)
    finished_at: Mapped[datetime | None] = mapped_column(Timestamp)
    duration_minutes: Mapped[int | None] = mapped_column(SmallInteger)
    total_volume_kg: Mapped[Decimal] = mapped_column(Numeric(10, 1), default=Decimal("0"), server_default="0")

    user: Mapped[User] = relationship(back_populates="workout_sessions")
    workout: Mapped[Workout | None] = relationship()
    workout_session_exercises: Mapped[list[WorkoutSessionExercise]] = relationship(
        back_populates="workout_session",
        cascade="all, delete-orphan",
        order_by=WorkoutSessionExercise.position,
        passive_deletes=True,
    )
