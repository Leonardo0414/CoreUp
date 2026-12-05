"""Planejamento (§9): body de POST/PUT /planned-activities e serialização (PlannedActivityResource)."""

import datetime as dt
from decimal import Decimal, InvalidOperation
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.errors import ATTRIBUTES
from app.core.timeutils import iso_date, today
from app.models import PlannedActivity
from app.schemas.common import required

ActivityType = Literal["workout", "cardio", "diet", "rest"]

ATTRIBUTES.update({
    "from": "data inicial",
    "to": "data final",
    "duration_minutes": "duração",
    "week_start": "início da semana",
    "replace": "substituir",
    "limit": "limite",
    "activities": "atividades",
    "weekday": "dia da semana",
})


# --------------------------------------------------------------------------- helpers de validação (mensagens Laravel)


def check_between(value, lo, hi, attribute: str):
    """Regra `between:lo,hi` numérica do Laravel."""
    if value is not None and not lo <= value <= hi:
        raise ValueError(f"O campo {attribute} deve estar entre {lo} e {hi}.")
    return value


def to_decimal(value, attribute: str) -> Decimal | None:
    """Regra `numeric`: aceita número ou texto numérico; vazio vira null."""
    if value is None or (isinstance(value, str) and value.strip() == ""):
        return None
    if isinstance(value, bool):
        raise ValueError(f"O campo {attribute} deve ser um número.")
    try:
        result = Decimal(str(value).strip())
    except InvalidOperation:
        raise ValueError(f"O campo {attribute} deve ser um número.") from None
    if not result.is_finite():
        raise ValueError(f"O campo {attribute} deve ser um número.")
    return result


def decimal_places(value: Decimal) -> int:
    exponent = value.as_tuple().exponent
    return -exponent if isinstance(exponent, int) and exponent < 0 else 0


def conflict(type_: str, existing: list[str]) -> str | None:
    """RN-44 (RoutineRules::conflict): um tipo por dia; descanso não coexiste com treino nem cardio."""
    if type_ in existing:
        return "Já existe uma atividade deste tipo neste dia."
    blocks_rest = bool({"workout", "cardio"} & set(existing))
    if (type_ == "rest" and blocks_rest) or (type_ in ("workout", "cardio") and "rest" in existing):
        return "Dia de descanso não pode ter treino nem cardio."
    return None


# --------------------------------------------------------------------------- entrada


class PlannedActivityIn(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={"examples": [{"date": "2025-01-15", "type": "workout", "workout_id": 2, "duration_minutes": None}]}
    )

    date: dt.date | None = Field(default=None, validate_default=True)
    type: ActivityType | None = Field(default=None, validate_default=True)
    workout_id: int | None = None
    duration_minutes: int | None = None

    @field_validator("date")
    @classmethod
    def _date(cls, v):
        return required(v, "O campo data é obrigatório.")

    @field_validator("type")
    @classmethod
    def _type(cls, v):
        return required(v, "O campo tipo é obrigatório.")

    @field_validator("duration_minutes")
    @classmethod
    def _duration(cls, v):
        return check_between(v, 5, 300, "duração")


# --------------------------------------------------------------------------- saída


def planned_activity_out(activity: PlannedActivity, upcoming: bool = False) -> dict:
    is_workout = activity.type == "workout"
    workout = activity.workout if is_workout else None
    data: dict = {
        "id": activity.id,
        "date": iso_date(activity.date),
        "type": activity.type,
        "workout": {
            "id": workout.id,
            "letter": workout.letter,
            "name": workout.name,
            "estimated_minutes": workout.estimated_minutes,
        } if workout else None,
        # D-63: duração do treino vem do treino.
        "duration_minutes": (workout.estimated_minutes if workout else None) if is_workout else activity.duration_minutes,
    }
    completed = getattr(activity, "completed", None)
    if completed is not None:
        data["completed"] = bool(completed)
    if upcoming:
        data["days_from_today"] = abs((activity.date - today()).days)
    return data
