"""Metas (§11). Meta de outro usuário → 404; excluir a principal → 403 (RN-41)."""

from fastapi import APIRouter, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import CurrentUser, DbSession
from app.core.errors import NotFound
from app.core.responses import envelope
from app.core.timeutils import today
from app.models import Goal, User
from app.schemas.goal import GoalIn, goal_out
from app.services import goal_service

router = APIRouter(prefix="/goals", tags=["Goals"])

_GOAL = {"id": 2, "title": "Reduzir 4 kg de gordura", "type": "lose_fat", "target_value": 4.0, "is_primary": False,
         "is_continuous": False, "due_date": "2025-04-30", "achieved_at": None}
_OK = {200: {"content": {"application/json": {"example": {"data": _GOAL}}}}}


def _find(db: Session, user: User, goal_id: int) -> Goal:
    goal = db.scalar(select(Goal).where(Goal.id == goal_id, Goal.user_id == user.id))
    if goal is None:
        raise NotFound()
    return goal


@router.get("", responses={200: {"content": {"application/json": {"example": {"data": [_GOAL]}}}}},
            summary="Metas ativas, principal primeiro")
def index(db: DbSession, user: CurrentUser):
    stmt = (
        select(Goal)
        .where(Goal.user_id == user.id, Goal.achieved_at.is_(None))
        .order_by(Goal.is_primary.desc(), Goal.id)
    )
    return envelope([goal_out(g) for g in db.scalars(stmt)])


@router.post("", status_code=status.HTTP_201_CREATED, responses={201: _OK[200]}, summary="Criar meta (máx. 5 ativas)")
def store(body: GoalIn, db: DbSession, user: CurrentUser):
    goal_service.validate(db, user, body, today(), creating=True)
    return envelope(goal_out(goal_service.create(db, user, body)))


@router.put("/{goal_id}", responses=_OK, summary="Editar meta")
def update(goal_id: int, body: GoalIn, db: DbSession, user: CurrentUser):
    goal = _find(db, user, goal_id)
    goal_service.validate(db, user, body, today(), creating=False)
    return envelope(goal_out(goal_service.update_goal(db, user, goal, body)))


@router.post("/{goal_id}/make-primary", responses=_OK, summary="Tornar principal (RN-41)")
def make_primary(goal_id: int, db: DbSession, user: CurrentUser):
    return envelope(goal_out(goal_service.make_primary(db, user, _find(db, user, goal_id))))


@router.delete(
    "/{goal_id}", status_code=status.HTTP_204_NO_CONTENT,
    responses={403: {"content": {"application/json": {"example": {"message": "Não é possível excluir a meta principal."}}}}},
    summary="Excluir meta",
)
def destroy(goal_id: int, db: DbSession, user: CurrentUser):
    goal_service.delete(db, _find(db, user, goal_id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
