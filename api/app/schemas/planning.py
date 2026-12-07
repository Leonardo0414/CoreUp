"""Planejamento (§9): body de POST /planning/plan-week."""

from datetime import date, timedelta

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.timeutils import today
from app.schemas.common import required

MONDAY_MESSAGE = "A semana deve começar numa segunda-feira."


def check_monday(value: date | None) -> date | None:
    if value is not None and value.weekday() != 0:
        raise ValueError(MONDAY_MESSAGE)
    return value


class PlanWeekIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [{"week_start": "2025-01-13", "replace": False}]})

    week_start: date | None = Field(default=None, validate_default=True)
    replace: bool | None = Field(default=None, validate_default=True)

    @field_validator("week_start")
    @classmethod
    def _week_start(cls, v):
        v = check_monday(required(v, "O campo início da semana é obrigatório."))
        if not v > today() - timedelta(days=7):  # RN-45: semana não inteiramente no passado
            raise ValueError("Não é possível planejar uma semana que já passou.")
        return v

    @field_validator("replace")
    @classmethod
    def _replace(cls, v):
        return required(v, "O campo substituir é obrigatório.")

