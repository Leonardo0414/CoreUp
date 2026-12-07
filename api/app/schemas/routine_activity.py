"""Minha rotina (§9 Routine, RN-46)."""

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models import RoutineActivity
from app.schemas.common import required
from app.schemas.planned_activity import ActivityType, check_between

MAX_ITEMS = 28


class RoutineItemIn(BaseModel):
    weekday: int | None = Field(default=None, validate_default=True)
    type: ActivityType | None = Field(default=None, validate_default=True)
    workout_id: int | None = None
    duration_minutes: int | None = None

    @field_validator("weekday")
    @classmethod
    def _weekday(cls, v):
        return check_between(required(v, "O campo dia da semana é obrigatório."), 1, 7, "dia da semana")

    @field_validator("type")
    @classmethod
    def _type(cls, v):
        return required(v, "O campo tipo é obrigatório.")

    @field_validator("duration_minutes")
    @classmethod
    def _duration(cls, v):
        return check_between(v, 5, 300, "duração")


class RoutineIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [{"activities": [
        {"weekday": 1, "type": "workout", "workout_id": 1},
        {"weekday": 1, "type": "diet"},
        {"weekday": 2, "type": "cardio", "duration_minutes": 30},
        {"weekday": 7, "type": "rest"},
    ]}]})

    activities: list[RoutineItemIn] | None = Field(default=None, validate_default=True)

    @field_validator("activities")
    @classmethod
    def _activities(cls, v):
        if v is None:
            raise ValueError("O campo atividades deve estar presente.")
        if len(v) > MAX_ITEMS:
            raise ValueError(f"O campo atividades não deve ter mais de {MAX_ITEMS} itens.")
        return v


def routine_activity_out(activity: RoutineActivity) -> dict:
    return {
        "id": activity.id,
        "weekday": activity.weekday,
        "type": activity.type,
        "workout": {"id": activity.workout.id, "letter": activity.workout.letter} if activity.workout else None,
        "duration_minutes": activity.duration_minutes,
    }
