"""Perfil (§10): PATCH /profile, PUT /profile/password, PATCH /profile/settings e ProfileResource."""

import re
from datetime import date
from decimal import Decimal
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.errors import ATTRIBUTES
from app.models import BodyMeasurement, User
from app.schemas.common import normalize_email, required
from app.schemas.planned_activity import check_between, decimal_places, to_decimal

ATTRIBUTES.update({
    "current_password": "senha atual",
    "birth_date": "data de nascimento",
    "location": "localização",
    "height_m": "altura",
    "daily_calorie_goal": "meta calórica diária",
    "weekly_workout_goal": "meta semanal de treinos",
})


class ProfileUpdateIn(BaseModel):
    """Todos `sometimes`: só os campos enviados são validados/gravados (`model_fields_set`)."""

    model_config = ConfigDict(json_schema_extra={"examples": [{"location": "Florianópolis, SC – Brasil", "height_m": 1.68}]})

    name: str | None = None
    email: str | None = None
    current_password: str | None = None
    birth_date: date | None = None
    gender: Literal["female", "male", "not_informed"] | None = None
    location: str | None = None
    height_m: Any = None

    @field_validator("name", mode="before")
    @classmethod
    def _squash_name(cls, v):
        return re.sub(r"\s+", " ", v.strip()) if isinstance(v, str) else v

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        v = required(v, "O campo nome é obrigatório.")
        if len(v) < 3:
            raise ValueError("O campo nome deve conter no mínimo 3 caracteres.")
        if len(v) > 100:
            raise ValueError("O campo nome não deve conter mais de 100 caracteres.")
        if not re.fullmatch(r"\S+(\s\S+)+", v):
            raise ValueError("Informe nome e sobrenome.")
        return v

    @field_validator("email", mode="before")
    @classmethod
    def _norm_email(cls, v):
        return normalize_email(v)

    @field_validator("email")
    @classmethod
    def _email(cls, v):
        from app.schemas.common import check_email

        v = required(v, "O campo e-mail é obrigatório.")
        if len(v) > 255:
            raise ValueError("O campo e-mail não deve conter mais de 255 caracteres.")
        return check_email(v)

    @field_validator("gender")
    @classmethod
    def _gender(cls, v):
        return required(v, "O campo gênero é obrigatório.")

    @field_validator("location")
    @classmethod
    def _location(cls, v):
        if v is not None and len(v) > 150:
            raise ValueError("O campo localização não deve conter mais de 150 caracteres.")
        return v

    @field_validator("height_m")
    @classmethod
    def _height(cls, v):
        v = to_decimal(v, "altura")
        if v is None:
            return None
        check_between(v, 1, Decimal("2.5"), "altura")
        if decimal_places(v) > 2:
            raise ValueError("Informe a altura com no máximo 2 casas decimais.")
        return v


class PasswordUpdateIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [
        {"current_password": "senha123", "password": "novaSenha456", "password_confirmation": "novaSenha456"}
    ]})

    current_password: str | None = Field(default=None, validate_default=True)
    password: str | None = Field(default=None, validate_default=True)
    password_confirmation: str | None = None

    @field_validator("current_password")
    @classmethod
    def _current(cls, v):
        return required(v, "Informe sua senha atual.")

    @field_validator("password")
    @classmethod
    def _password(cls, v):
        v = required(v, "Informe a nova senha.")
        if len(v) > 72:
            raise ValueError("O campo nova senha não deve conter mais de 72 caracteres.")
        if len(v) < 8 or not re.search(r"[^\W\d_]", v) or not re.search(r"\d", v):
            raise ValueError("A senha deve ter ao menos 8 caracteres, com letras e números.")
        return v


class SettingsUpdateIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [{"daily_calorie_goal": 2700, "weekly_workout_goal": 5}]})

    daily_calorie_goal: int | None = None
    weekly_workout_goal: int | None = None

    @field_validator("daily_calorie_goal")
    @classmethod
    def _calories(cls, v):
        return check_between(required(v, "O campo meta calórica diária é obrigatório."), 1000, 6000, "meta calórica diária")

    @field_validator("weekly_workout_goal")
    @classmethod
    def _workouts(cls, v):
        return check_between(required(v, "O campo meta semanal de treinos é obrigatório."), 1, 14, "meta semanal de treinos")


# --------------------------------------------------------------------------- saída


def bmi(weight: float | None, height: float | None) -> float | None:
    """M01 (BmiCalculator::calculate)."""
    if weight is None or height is None or height <= 0:
        return None
    return round(weight / height**2, 1)


def bmi_category(value: float | None) -> str | None:
    """M02, sobre o IMC já arredondado."""
    if value is None:
        return None
    if value < 18.5:
        return "underweight"
    if value < 25.0:
        return "normal"
    if value < 30.0:
        return "overweight"
    return "obese"


def age_on(birth: date | None, today: date) -> int | None:
    """RN-17: anos completos até hoje."""
    if birth is None:
        return None
    return today.year - birth.year - ((today.month, today.day) < (birth.month, birth.day))


def profile_out(user: User, measurement: BodyMeasurement | None, today: date) -> dict:
    profile = user.profile
    weight = float(measurement.weight_kg) if measurement else None
    height = float(profile.height_m) if profile and profile.height_m is not None else None
    value = bmi(weight, height)
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "avatar_url": profile.avatar_url if profile else None,
        "is_premium": bool(profile.is_premium) if profile else False,
        "gender": profile.gender if profile else "not_informed",
        "birth_date": profile.birth_date.isoformat() if profile and profile.birth_date else None,
        "age": age_on(profile.birth_date if profile else None, today),
        "location": profile.location if profile else None,
        "training_plan": profile.training_plan if profile else None,
        "daily_calorie_goal": profile.daily_calorie_goal if profile and profile.daily_calorie_goal is not None else 2000,
        "weekly_workout_goal": profile.weekly_workout_goal if profile and profile.weekly_workout_goal is not None else 5,
        "measurements": {
            "weight_kg": weight,
            "height_m": height,
            "bmi": value,
            "bmi_category": bmi_category(value),
            "measured_at": measurement.measured_at.isoformat() if measurement else None,
        },
    }
