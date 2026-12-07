"""Perfil (§10): edição parcial, troca de senha (RN-19, RN-20) e metas de configuração (RN-39)."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ValidationFailed
from app.core.security import hash_password, verify_password
from app.models import BodyMeasurement, Profile, User
from app.schemas.profile import PasswordUpdateIn, ProfileUpdateIn, SettingsUpdateIn

WRONG_PASSWORD = "A senha está incorreta."
PROFILE_FIELDS = ("birth_date", "gender", "location", "height_m")


def latest_measurement(db: Session, user: User) -> BodyMeasurement | None:
    """RN-28: avaliação mais recente."""
    return db.scalar(
        select(BodyMeasurement)
        .where(BodyMeasurement.user_id == user.id)
        .order_by(BodyMeasurement.measured_at.desc())
        .limit(1)
    )


def _add_years(day: date, years: int) -> date:
    try:
        return day.replace(year=day.year + years)
    except ValueError:  # 29/02 → 28/02 (Carbon subYears faz overflow para 01/03; diferença irrelevante)
        return day.replace(year=day.year + years, day=28)


def update_profile(db: Session, user: User, data: ProfileUpdateIn, today: date) -> None:
    sent = data.model_fields_set
    errors: dict[str, list[str]] = {}

    if "email" in sent and db.scalar(select(User.id).where(User.email == data.email, User.id != user.id)):
        errors.setdefault("email", []).append("Este e-mail já está cadastrado.")
    if "email" in sent and not data.current_password:
        errors.setdefault("current_password", []).append("Informe sua senha atual para trocar o e-mail.")
    elif data.current_password and not verify_password(data.current_password, user.password):
        errors.setdefault("current_password", []).append(WRONG_PASSWORD)

    if "birth_date" in sent and data.birth_date is not None:
        b = data.birth_date
        if not b < today:
            errors.setdefault("birth_date", []).append("A data de nascimento deve estar no passado.")
        if not (b <= _add_years(today, -13) and b > _add_years(today, -101)):
            errors.setdefault("birth_date", []).append("A idade deve estar entre 13 e 100 anos.")
    if errors:
        raise ValidationFailed(errors)

    try:  # uma transação (DB::transaction no Laravel)
        for field in ("name", "email"):
            if field in sent:
                setattr(user, field, getattr(data, field))
        profile_data = {f: getattr(data, f) for f in PROFILE_FIELDS if f in sent}
        if profile_data:
            profile = user.profile or Profile(user_id=user.id)
            for key, value in profile_data.items():
                setattr(profile, key, value)
            user.profile = profile
        db.commit()
    except Exception:
        db.rollback()
        raise


def update_password(db: Session, user: User, data: PasswordUpdateIn) -> None:
    errors: dict[str, list[str]] = {}
    if not verify_password(data.current_password, user.password):
        errors["current_password"] = [WRONG_PASSWORD]
    if data.password == data.current_password:
        errors.setdefault("password", []).append("A nova senha deve ser diferente da atual.")
    if data.password != data.password_confirmation:
        errors.setdefault("password", []).append("As senhas não coincidem.")
    if errors:
        raise ValidationFailed(errors)
    user.password = hash_password(data.password)
    db.commit()


def update_settings(db: Session, user: User, data: SettingsUpdateIn) -> None:
    values = data.model_dump(include=data.model_fields_set)
    if values:
        profile = user.profile or Profile(user_id=user.id)
        for key, value in values.items():
            setattr(profile, key, value)
        user.profile = profile
        db.commit()
