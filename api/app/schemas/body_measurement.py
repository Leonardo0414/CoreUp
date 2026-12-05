"""Avaliações corporais (06-api §8): entrada (SaveBodyMeasurementRequest), query da lista e saída
(BodyMeasurementResource: IMC com a altura atual do perfil, D-49, e variação vs. anterior, M05)."""

from datetime import date
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, model_validator

from app.models import BodyMeasurement
from app.schemas.meal import Rules
from app.services import bmi
from app.services.bmi import php_round

ATTRIBUTES = {
    "measured_at": "data da avaliação",
    "weight_kg": "peso",
    "waist_cm": "cintura",
    "arm_cm": "braço",
    "thigh_cm": "coxa",
    "height_m": "altura",
}
MESSAGES = {
    "measured_at.before_or_equal": "A data da avaliação não pode ser futura.",
    "measured_at.unique": "Já existe uma avaliação nesta data.",
    "height_m.decimal": "Informe a altura com no máximo 2 casas decimais.",
    "*.decimal": "Informe no máximo 1 casa decimal.",
}
EXAMPLE = {"measured_at": "2025-02-10", "weight_kg": 68.4, "waist_cm": 72.0, "arm_cm": 31.0, "thigh_cm": 56.0, "height_m": 1.68}


class BodyMeasurementIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [EXAMPLE]})

    measured_at: date
    weight_kg: Decimal
    waist_cm: Decimal | None = None
    arm_cm: Decimal | None = None
    thigh_cm: Decimal | None = None
    height_m: Decimal | None = None

    @model_validator(mode="before")
    @classmethod
    def _laravel_rules(cls, data: Any) -> dict[str, Any]:
        return validate_measurement(data)


def validate_measurement(data: Any) -> dict[str, Any]:
    r = Rules(data, ATTRIBUTES, MESSAGES)
    out: dict[str, Any] = {}
    if r.required("measured_at"):
        out["measured_at"] = r.date("measured_at", not_future=True)
    if r.required("weight_kg"):
        out["weight_kg"] = r.decimal("weight_kg", "30", "300", 1)
    out["waist_cm"] = r.decimal("waist_cm", "40", "200", 1)
    out["arm_cm"] = r.decimal("arm_cm", "15", "70", 1)
    out["thigh_cm"] = r.decimal("thigh_cm", "25", "100", 1)
    out["height_m"] = r.decimal("height_m", "1", "2.5", 2)
    r.check()
    return out


def unique_date_error() -> dict[str, list[str]]:
    return {"measured_at": [MESSAGES["measured_at.unique"]]}


def validate_list_query(per_page: str | None, sort: str | None) -> tuple[int, str]:
    r = Rules({"per_page": per_page, "sort": sort}, {"per_page": "itens por página", "sort": "ordenação"})
    pp = r.integer("per_page", 1, 50)
    s = r.enum("sort", ("measured_at", "-measured_at", "bmi", "-bmi"), rule="in")
    r.check()
    return pp or 15, s or "-measured_at"


def _decimal(value: Decimal | None) -> float | None:
    return None if value is None else float(value)


def measurement_out(row: Any, height_m: Decimal | None) -> dict[str, Any]:
    """`row` = (BodyMeasurement, previous_weight_kg, latest_measured_at) de evolution_service.measurements_with_previous."""
    m: BodyMeasurement = row[0]
    previous, latest = row[1], row[2]
    weight = Decimal(m.weight_kg)
    out: dict[str, Any] = {
        "id": m.id,
        "measured_at": m.measured_at.isoformat(),
        "weight_kg": float(weight),
        "waist_cm": _decimal(m.waist_cm),
        "arm_cm": _decimal(m.arm_cm),
        "thigh_cm": _decimal(m.thigh_cm),
        "bmi": bmi.calculate(weight, height_m),
        "weight_change": None if previous is None else {
            "absolute": php_round(weight - Decimal(previous), 1),
            "percent": php_round((weight - Decimal(previous)) / Decimal(previous) * 100, 1),
        },
    }
    if latest is not None:
        out["is_latest"] = str(latest)[:10] == m.measured_at.isoformat()
    return out
