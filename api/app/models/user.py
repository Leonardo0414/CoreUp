from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import Timestamp, TimestampMixin

if TYPE_CHECKING:
    from app.models import (
        BodyMeasurement, Goal, Meal, PlannedActivity, Profile, RoutineActivity, Workout, WorkoutSession,
    )

ROLES = ("user", "admin")


class User(TimestampMixin, Base):
    __tablename__ = "users"
    __table_args__ = (CheckConstraint("role IN ('user', 'admin')", name="role_check"),)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    email_verified_at: Mapped[datetime | None] = mapped_column(Timestamp)
    password: Mapped[str] = mapped_column(String(255))
    remember_token: Mapped[str | None] = mapped_column(String(100))
    role: Mapped[str] = mapped_column(String(10), default="user", server_default="user")

    profile: Mapped[Profile | None] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    goals: Mapped[list[Goal]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    body_measurements: Mapped[list[BodyMeasurement]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    workouts: Mapped[list[Workout]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    workout_sessions: Mapped[list[WorkoutSession]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    meals: Mapped[list[Meal]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    planned_activities: Mapped[list[PlannedActivity]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    routine_activities: Mapped[list[RoutineActivity]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)

    @property
    def is_admin(self) -> bool:
        return self.role == "admin"
