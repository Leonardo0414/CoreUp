"""Calendário do Planejamento (§9). Atividade de outro usuário → 404."""

from datetime import date

from fastapi import APIRouter, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import CurrentUser, DbSession
from app.core.errors import NotFound, ValidationFailed, raise_validation
from app.core.responses import envelope
from app.core.timeutils import now
from app.models import PlannedActivity, User
from app.schemas.planned_activity import PlannedActivityIn, planned_activity_out
from app.services import planning_service

router = APIRouter(prefix="/planned-activities", tags=["Planning"])

MAX_RANGE_DAYS = 42  # 6 semanas da grade

_ITEM = {"id": 1001, "date": "2025-01-15", "type": "workout",
         "workout": {"id": 2, "letter": "B", "name": "Costas e Bíceps", "estimated_minutes": 45},
         "duration_minutes": 45, "completed": False}
_OK = {200: {"content": {"application/json": {"example": {"data": _ITEM}}}}}


def _find(db: Session, user: User, activity_id: int) -> PlannedActivity:
    activity = db.scalar(
        select(PlannedActivity).where(PlannedActivity.id == activity_id, PlannedActivity.user_id == user.id)
    )
    if activity is None:
        raise NotFound()
    return activity


def _out(db: Session, user: User, activity: PlannedActivity) -> dict:
    db.refresh(activity, ["workout"])
    planning_service.with_completion(db, user, [activity])
    return envelope(planned_activity_out(activity))


@router.get("", responses={200: {"content": {"application/json": {"example": {"data": [_ITEM]}}}}},
            summary="Atividades de um intervalo (máx. 42 dias)")
def index(
    db: DbSession,
    user: CurrentUser,
    from_: date | None = Query(None, alias="from"),
    to: date | None = Query(None),
):
    errors: dict[str, list[str]] = {}
    if from_ is None:
        errors["from"] = ["O campo data inicial é obrigatório."]
    if to is None:
        errors["to"] = ["O campo data final é obrigatório."]
    elif from_ is not None and to < from_:
        errors["to"] = ["O campo data final deve ser uma data posterior ou igual a data inicial."]
    if errors:
        raise ValidationFailed(errors)
    if (to - from_).days + 1 > MAX_RANGE_DAYS:
        raise_validation("to", "O intervalo pode ter no máximo 42 dias.")
    return envelope([planned_activity_out(a) for a in planning_service.between(db, user, from_, to)])


@router.post("", status_code=status.HTTP_201_CREATED, responses={201: _OK[200]}, summary="Criar atividade num dia")
def store(body: PlannedActivityIn, db: DbSession, user: CurrentUser):
    planning_service.validate_activity(db, user, body)
    activity = PlannedActivity(user_id=user.id, **planning_service.activity_attributes(body))
    db.add(activity)
    db.commit()
    return _out(db, user, activity)


@router.put("/{activity_id}", responses=_OK, summary="Alterar atividade")
def update(activity_id: int, body: PlannedActivityIn, db: DbSession, user: CurrentUser):
    activity = _find(db, user, activity_id)
    planning_service.validate_activity(db, user, body, ignore_id=activity.id)
    type_changed = activity.type != body.type
    for key, value in planning_service.activity_attributes(body).items():
        setattr(activity, key, value)
    if type_changed:
        activity.completed_at = None
    db.commit()
    return _out(db, user, activity)


@router.delete("/{activity_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Remover atividade")
def destroy(activity_id: int, db: DbSession, user: CurrentUser):
    db.delete(_find(db, user, activity_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _ensure_manual(activity: PlannedActivity) -> None:
    """RN-49: só cardio e descanso são marcados manualmente."""
    if activity.type not in ("cardio", "rest"):
        raise_validation("type", "Esta atividade é concluída automaticamente.")


@router.post("/{activity_id}/complete", responses=_OK, summary="Marcar cardio/descanso concluído")
def complete(activity_id: int, db: DbSession, user: CurrentUser):
    activity = _find(db, user, activity_id)
    _ensure_manual(activity)
    activity.completed_at = activity.completed_at or now()
    db.commit()
    return _out(db, user, activity)


@router.delete("/{activity_id}/complete", responses=_OK, summary="Desmarcar conclusão")
def uncomplete(activity_id: int, db: DbSession, user: CurrentUser):
    activity = _find(db, user, activity_id)
    _ensure_manual(activity)
    activity.completed_at = None
    db.commit()
    return _out(db, user, activity)
