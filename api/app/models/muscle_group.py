from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, Boolean, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.exercise_muscle_group import ExerciseMuscleGroup


class MuscleGroup(TimestampMixin, Base):
    __tablename__ = "muscle_groups"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    slug: Mapped[str] = mapped_column(String(40), unique=True)
    name: Mapped[str] = mapped_column(String(60), unique=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")

    exercise_links: Mapped[list[ExerciseMuscleGroup]] = relationship(back_populates="muscle_group", passive_deletes=True)
