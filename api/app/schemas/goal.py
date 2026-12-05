"""Metas (§11): body de POST/PUT /goals e GoalResource."""

from datetime import date
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.errors import ATTRIBUTES
from app.core.timeutils import iso_date, iso_datetime
from app.models import Goal
from app.schemas.common import required
from app.schemas.planned_activity import check_between, decimal_places, to_decimal

ATTRIBUTES.update({
    "target_value": "valor-alvo",
    "is_continuous": "contínua",
    "due_date": "prazo",
    "is_primary": "meta principal",
})

GoalType = Literal["gain_muscle", "lose_weight", "lose_fat", "improve_conditioning", "maintain_health", "custom"]


class GoalIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [{
        "title": "Reduzir 4 kg de gordura", "type": "lose_fat", "target_value": 4.0,
        "is_continuous": False, "due_date": "2025-04-30", "is_primary": False,
    }]})

    title: str | None = Field(default=None, validate_default=True)
    type: GoalType | None = Field(default=None, validate_default=True)
    target_value: Any = None
    is_continuous: bool | None = Field(default=None, validate_default=True)
    due_date: date | None = None
    is_primary: bool = False

    @field_validator("title")
    @classmethod
    def _title(cls, v):
        v = required(v, "O campo título é obrigatório.")
        if len(v) < 3:
            raise ValueError("O campo título deve conter no mínimo 3 caracteres.")
        if len(v) > 100:
            raise ValueError("O campo título não deve conter mais de 100 caracteres.")
        return v

    @field_validator("type")
    @classmethod
    def _type(cls, v):
        return required(v, "O campo tipo é obrigatório.")

    @field_validator("target_value")
    @classmethod
    def _target(cls, v):
        v = to_decimal(v, "valor-alvo")
        if v is None:
            return None
        check_between(v, 0, 999.9, "valor-alvo")
        if decimal_places(v) > 1:
            raise ValueError("Informe no máximo 1 casa decimal.")
        return v

    @field_validator("is_continuous")
    @classmethod
    def _continuous(cls, v):
        return required(v, "O campo contínua é obrigatório.")


def goal_out(goal: Goal) -> dict:
    return {
        "id": goal.id,
        "title": goal.title,
        "type": goal.type,
        "target_value": None if goal.target_value is None else float(goal.target_value),
        "is_primary": goal.is_primary,
        "is_continuous": goal.is_continuous,
        "due_date": iso_date(goal.due_date),
        "achieved_at": iso_datetime(goal.achieved_at),
    }
