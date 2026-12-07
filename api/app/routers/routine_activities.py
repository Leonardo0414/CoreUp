"""Minha rotina (RN-46): modelo semanal substituído por inteiro."""

from fastapi import APIRouter
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import CurrentUser, DbSession
from app.core.errors import ValidationFailed
from app.core.responses import envelope
from app.models import RoutineActivity, User
from app.schemas.planned_activity import conflict
from app.schemas.routine_activity import RoutineIn, routine_activity_out
from app.services.planning_service import check_workout_id, type_order

router = APIRouter(prefix="/routine-activities", tags=["Planning"])


def _list(db: Session, user: User) -> dict:
    stmt = (
        select(RoutineActivity)
        .options(selectinload(RoutineActivity.workout))
        .where(RoutineActivity.user_id == user.id)
        .order_by(RoutineActivity.weekday, type_order(RoutineActivity.type))
    )
    return envelope([routine_activity_out(r) for r in db.scalars(stmt)])


@router.get("", summary="Modelo semanal")
def index(db: DbSession, user: CurrentUser):
    return _list(db, user)


@router.put("", summary="Substitui o modelo inteiro")
def update(body: RoutineIn, db: DbSession, user: CurrentUser):
    errors: dict[str, list[str]] = {}
    for i, a in enumerate(body.activities):
        check_workout_id(db, user, a.type, a.workout_id, f"activities.{i}.workout_id", errors)
    if errors:
        raise ValidationFailed(errors)

    seen: dict[int, list[str]] = {}
    for i, a in enumerate(body.activities):  # RN-44 por dia da semana
        message = conflict(a.type, seen.get(a.weekday, []))
        if message:
            errors[f"activities.{i}.type"] = [message]
        seen.setdefault(a.weekday, []).append(a.type)
    if errors:
        raise ValidationFailed(errors)

    try:
        db.execute(delete(RoutineActivity).where(RoutineActivity.user_id == user.id))
        db.add_all([
            RoutineActivity(
                user_id=user.id,
                weekday=a.weekday,
                type=a.type,
                workout_id=a.workout_id if a.type == "workout" else None,
                duration_minutes=a.duration_minutes if a.type == "cardio" else None,
            )
            for a in body.activities
        ])
        db.commit()
    except Exception:
        db.rollback()
        raise
    return _list(db, user)
