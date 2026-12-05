from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, SmallInteger, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.exercise import Exercise
    from app.models.muscle_group import MuscleGroup

MUSCLE_ROLES = ("primary", "secondary")


class ExerciseMuscleGroup(Base):
    """Pivot exercício ↔ grupo muscular, com `role` (primary/secondary) e `position`."""

    __tablename__ = "exercise_muscle_group"
    __table_args__ = (CheckConstraint("role IN ('primary', 'secondary')", name="role_check"),)

    exercise_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("exercises.id", ondelete="CASCADE"), primary_key=True)
    muscle_group_id: Mapped[int] = mapped_column(
        BigInteger, ForeignKey("muscle_groups.id", ondelete="RESTRICT"), primary_key=True, index=True
    )
    role: Mapped[str] = mapped_column(String(10), default="primary", server_default="primary")
    position: Mapped[int] = mapped_column(SmallInteger, default=1, server_default="1")

    exercise: Mapped[Exercise] = relationship(back_populates="muscle_links")
    muscle_group: Mapped[MuscleGroup] = relationship(back_populates="exercise_links", lazy="joined")
