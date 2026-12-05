"""Catálogo de exercícios (§5 + §16.2)."""

from fastapi import APIRouter, Query, Request, Response, status
from sqlalchemy import select

from app.core.deps import AdminUser, CurrentUser, DbSession
from app.core.errors import NotFound, ValidationFailed
from app.core.responses import envelope, paginate
from app.models import Exercise, ExerciseMuscleGroup, MuscleGroup, Workout, WorkoutExercise
from app.schemas.exercise import EXERCISE_EXAMPLE, ExerciseIn, exercise_detail_out, exercise_out

router = APIRouter(prefix="/exercises", tags=["Exercises"])

_ITEM = {
    "id": 1, "slug": "supino-reto", "name": "Supino reto", "description": "…", "unit": "reps",
    "suggested_sets_min": 3, "suggested_sets_max": 4, "suggested_reps_min": 8, "suggested_reps_max": 12,
    "tips": ["…"], "thumbnail_url": None, "female_image_url": "/images/exercises/supino-reto-female.png",
    "male_image_url": "/images/exercises/supino-reto-male.png", "female_video_url": None, "male_video_url": None,
    "is_active": True, "muscle_groups": [{"id": 1, "slug": "chest", "name": "Peitoral", "role": "primary"}],
}
_DETAIL = {
    **_ITEM,
    "media": {"female": {"image_url": "/images/exercises/supino-reto-female.png", "video_url": None},
              "male": {"image_url": "/images/exercises/supino-reto-male.png", "video_url": None}},
    "default_version": "female",
    "prescription": {"workout_id": 1, "sets": 4, "reps_min": 8, "reps_max": 12, "rest_seconds": 90},
}
_403 = {403: {"content": {"application/json": {"example": {"message": "Acesso restrito a administradores."}}}}}


@router.get(
    "",
    responses={200: {"content": {"application/json": {"examples": {
        "lista": {"value": {"data": [_ITEM]}},
        "paginada": {"value": {"data": [_ITEM], "links": {"first": "…?page=1", "last": "…?page=3", "prev": None, "next": "…?page=2"},
                               "meta": {"current_page": 1, "last_page": 3, "per_page": 12, "total": 27}}},
    }}}}},
    summary="Catálogo (paginação opcional com `page`)",
)
def index(
    request: Request,
    db: DbSession,
    user: CurrentUser,
    search: str | None = Query(None, max_length=100),
    muscle_group: str | None = Query(None, max_length=50),
    include_inactive: bool = Query(False),
    page: int | None = Query(None, ge=1),
    per_page: int = Query(12, ge=1, le=50),
):
    if search is not None and search.strip() and len(search.strip()) < 2:
        raise ValidationFailed({"search": ["O campo busca deve conter no mínimo 2 caracteres."]})
    stmt = select(Exercise).order_by(Exercise.name)
    if not (include_inactive and user.is_admin):
        stmt = stmt.where(Exercise.is_active.is_(True))
    if search and search.strip():
        term = search.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        stmt = stmt.where(Exercise.name.ilike(f"%{term}%", escape="\\"))
    if muscle_group:
        stmt = stmt.where(
            Exercise.muscle_links.any(ExerciseMuscleGroup.muscle_group.has(MuscleGroup.slug == muscle_group))
        )
    if page is None:
        return envelope([exercise_out(e) for e in db.scalars(stmt)])
    return paginate(db, stmt, request, exercise_out, page, per_page)


def _find(db, exercise_id: int, user) -> Exercise:
    ex = db.get(Exercise, exercise_id)
    if ex is None or (not ex.is_active and not user.is_admin):
        raise NotFound()
    return ex


@router.get(
    "/{exercise_id}",
    responses={200: {"content": {"application/json": {"example": {"data": _DETAIL}}}}},
    summary="Detalhe; `workout_id` inclui a prescrição do treino",
)
def show(exercise_id: int, db: DbSession, user: CurrentUser, workout_id: int | None = Query(None)):
    ex = _find(db, exercise_id, user)
    prescription = None
    if workout_id is not None:
        # Treino de outro usuário (ou inexistente) -> 404 (RN-57).
        workout = db.scalar(select(Workout).where(Workout.id == workout_id, Workout.user_id == user.id))
        if workout is None:
            raise NotFound()
        prescription = db.scalar(
            select(WorkoutExercise).where(WorkoutExercise.workout_id == workout.id, WorkoutExercise.exercise_id == ex.id)
        )
    gender = user.profile.gender if user.profile else None
    return envelope(exercise_detail_out(ex, gender, prescription))


@router.post(
    "", status_code=status.HTTP_201_CREATED,
    responses={201: {"content": {"application/json": {"example": {"data": _DETAIL}}}}, **_403},
    summary="Criar exercício (admin)",
    openapi_extra={"requestBody": {"content": {"application/json": {"example": EXERCISE_EXAMPLE}}}},
)
def store(body: ExerciseIn, db: DbSession, user: AdminUser):
    from app.services.exercise_service import save_exercise

    ex = save_exercise(db, body)
    return envelope(exercise_detail_out(ex, user.profile.gender if user.profile else None, None))


@router.put("/{exercise_id}", responses=_403, summary="Editar exercício (admin)")
def update(exercise_id: int, body: ExerciseIn, db: DbSession, user: AdminUser):
    from app.services.exercise_service import save_exercise

    ex = save_exercise(db, body, _find(db, exercise_id, user))
    return envelope(exercise_detail_out(ex, user.profile.gender if user.profile else None, None))


@router.delete("/{exercise_id}", status_code=status.HTTP_204_NO_CONTENT, responses=_403, summary="Desativar (soft delete, admin)")
def destroy(exercise_id: int, db: DbSession, user: AdminUser):
    _find(db, exercise_id, user).is_active = False
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
