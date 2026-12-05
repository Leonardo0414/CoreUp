"""Treinos do usuário (§4). `{workout_id}` de outro usuário -> 404 (RN-57)."""

from fastapi import APIRouter, Response, status

from app.core.deps import CurrentUser, DbSession
from app.core.responses import envelope
from app.schemas.workout import WORKOUT_EXAMPLE, WorkoutIn, workout_out, workout_summary_out
from app.services import workout_service

router = APIRouter(prefix="/workouts", tags=["Workouts"])

_SUMMARY = {"id": 1, "letter": "A", "name": "Peito, Ombro e Tríceps", "level": "intermediate", "estimated_minutes": 50, "exercises_count": 7}
_DETAIL = {
    "id": 1, "letter": "A", "name": "Peito, Ombro e Tríceps", "description": "Foco no desenvolvimento de peito, ombros e tríceps.",
    "level": "intermediate", "estimated_minutes": 50, "image_url": None, "exercises_count": 1,
    "exercises": [{"id": 11, "position": 1, "sets": 4, "reps_min": 8, "reps_max": 12, "rest_seconds": 90,
                   "exercise": {"id": 1, "slug": "supino-reto", "name": "Supino reto", "unit": "reps", "thumbnail_url": None}}],
}
_422 = {422: {"content": {"application/json": {"example": {
    "message": "Você já tem um treino com esta letra.", "errors": {"letter": ["Você já tem um treino com esta letra."]}}}}}}
_404 = {404: {"content": {"application/json": {"example": {"message": "Registro não encontrado."}}}}}


@router.get("", summary="Lista de treinos com contagem de exercícios",
            responses={200: {"content": {"application/json": {"example": {"data": [_SUMMARY]}}}}})
def index(db: DbSession, user: CurrentUser):
    return envelope([workout_summary_out(w, c) for w, c in workout_service.list_workouts(db, user)])


@router.get("/{workout_id}", summary="Detalhe com exercícios ordenados",
            responses={200: {"content": {"application/json": {"example": {"data": _DETAIL}}}}, **_404})
def show(workout_id: int, db: DbSession, user: CurrentUser):
    return envelope(workout_out(workout_service.find_workout(db, user, workout_id)))


@router.post("", status_code=status.HTTP_201_CREATED, summary="Criar treino",
             responses={201: {"content": {"application/json": {"example": {"data": _DETAIL}}}}, **_422},
             openapi_extra={"requestBody": {"content": {"application/json": {"example": WORKOUT_EXAMPLE}}}})
def store(body: WorkoutIn, db: DbSession, user: CurrentUser):
    return envelope(workout_out(workout_service.save_workout(db, user, body)))


@router.put("/{workout_id}", summary="Atualizar treino (substitui a lista de exercícios)",
            responses={200: {"content": {"application/json": {"example": {"data": _DETAIL}}}}, **_404, **_422})
def update(workout_id: int, body: WorkoutIn, db: DbSession, user: CurrentUser):
    workout = workout_service.find_workout(db, user, workout_id)
    return envelope(workout_out(workout_service.save_workout(db, user, body, workout)))


@router.delete("/{workout_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Excluir treino (sessões passadas ficam)",
               responses=_404)
def destroy(workout_id: int, db: DbSession, user: CurrentUser):
    workout_service.delete_workout(db, user, workout_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
