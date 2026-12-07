"""Grupos musculares (§5 + §16.2)."""

from fastapi import APIRouter, Query, Response, status
from sqlalchemy import func, select

from app.core.deps import AdminUser, CurrentUser, DbSession
from app.core.errors import NotFound
from app.core.responses import envelope
from app.models import Exercise, ExerciseMuscleGroup, MuscleGroup
from app.schemas.exercise import MuscleGroupIn, muscle_group_out
from app.services.exercise_service import save_muscle_group

router = APIRouter(prefix="/muscle-groups", tags=["Muscle groups"])

_EX = {"data": [{"id": 1, "slug": "chest", "name": "Peitoral", "is_active": True, "exercises_count": 3}]}


def _count(db, mg_id: int, include_inactive: bool) -> int:
    stmt = (
        select(func.count()).select_from(ExerciseMuscleGroup)
        .join(Exercise, Exercise.id == ExerciseMuscleGroup.exercise_id)
        .where(ExerciseMuscleGroup.muscle_group_id == mg_id)
    )
    if not include_inactive:
        stmt = stmt.where(Exercise.is_active.is_(True))
    return db.scalar(stmt) or 0


@router.get("", responses={200: {"content": {"application/json": {"example": _EX}}}}, summary="Lista de músculos")
def index(db: DbSession, user: CurrentUser, include_inactive: bool = Query(False)):
    show_all = include_inactive and user.is_admin
    stmt = select(MuscleGroup).order_by(MuscleGroup.name)
    if not show_all:
        stmt = stmt.where(MuscleGroup.is_active.is_(True))
    return envelope([muscle_group_out(mg, _count(db, mg.id, show_all)) for mg in db.scalars(stmt)])


@router.post("", status_code=status.HTTP_201_CREATED, summary="Criar (admin)")
def store(body: MuscleGroupIn, db: DbSession, _: AdminUser):
    mg = save_muscle_group(db, body)
    return envelope(muscle_group_out(mg, 0))


def _find(db, mg_id: int) -> MuscleGroup:
    mg = db.get(MuscleGroup, mg_id)
    if mg is None:
        raise NotFound()
    return mg


@router.put("/{muscle_group_id}", summary="Editar (admin)")
def update(muscle_group_id: int, body: MuscleGroupIn, db: DbSession, _: AdminUser):
    mg = save_muscle_group(db, body, _find(db, muscle_group_id))
    return envelope(muscle_group_out(mg, _count(db, mg.id, True)))


@router.delete("/{muscle_group_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Desativar (soft delete, admin)")
def destroy(muscle_group_id: int, db: DbSession, _: AdminUser):
    _find(db, muscle_group_id).is_active = False
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
