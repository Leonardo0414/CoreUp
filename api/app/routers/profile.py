"""Perfil (§10). O objeto inclui `role` (§16.1)."""

from fastapi import APIRouter, Response, status
from sqlalchemy.orm import Session

from app.core.deps import CurrentUser, DbSession
from app.core.responses import envelope
from app.core.timeutils import today
from app.models import User
from app.schemas.profile import PasswordUpdateIn, ProfileUpdateIn, SettingsUpdateIn, profile_out
from app.services import profile_service

router = APIRouter(prefix="/profile", tags=["Profile"])

_EXAMPLE = {
    "id": 1, "name": "Tainara Klaus", "email": "tainara.klaus@coreup.com", "role": "user", "avatar_url": None,
    "is_premium": True, "gender": "female", "birth_date": "1994-03-14", "age": 30,
    "location": "Florianópolis, SC – Brasil", "training_plan": "Hipertrofia", "daily_calorie_goal": 2700,
    "weekly_workout_goal": 5,
    "measurements": {"weight_kg": 68.4, "height_m": 1.68, "bmi": 24.2, "bmi_category": "normal", "measured_at": "2025-02-10"},
}
_OK = {200: {"content": {"application/json": {"example": {"data": _EXAMPLE}}}}}


def _out(db: Session, user: User) -> dict:
    db.refresh(user)
    return envelope(profile_out(user, profile_service.latest_measurement(db, user), today()))


@router.get("", responses=_OK, summary="Perfil (hero, meus dados e minhas medidas)")
def show(db: DbSession, user: CurrentUser):
    return _out(db, user)


@router.patch("", responses=_OK, summary="Edição parcial do perfil")
def update(body: ProfileUpdateIn, db: DbSession, user: CurrentUser):
    profile_service.update_profile(db, user, body, today())
    return _out(db, user)


@router.put("/password", status_code=status.HTTP_204_NO_CONTENT, summary="Trocar senha (RN-20)")
def update_password(body: PasswordUpdateIn, db: DbSession, user: CurrentUser):
    profile_service.update_password(db, user, body)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/settings", responses=_OK, summary="Meta calórica e meta semanal de treinos (RN-39)")
def update_settings(body: SettingsUpdateIn, db: DbSession, user: CurrentUser):
    profile_service.update_settings(db, user, body)
    return _out(db, user)
