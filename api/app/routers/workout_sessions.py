"""Sessões de treino (§6 + §16.3). `{session_id}` de outro usuário -> 404 (RN-57)."""

from datetime import date, datetime

from fastapi import APIRouter, Query, Request, status

from app.core.deps import CurrentUser, DbSession
from app.core.errors import ValidationFailed
from app.core.responses import envelope, paginate
from app.models import SESSION_STATUSES
from app.schemas.workout_session import StartSessionIn, UpdateSessionExerciseIn, session_exercise_out, session_list_out, session_out
from app.services import workout_session_service as service

router = APIRouter(prefix="/workout-sessions", tags=["Workout sessions"])

_EX_ITEM = {"id": 900, "position": 1, "exercise": {"id": 1, "name": "Supino reto", "unit": "reps"},
            "completed": False, "sets": 4, "reps": 12, "load_kg": None}
_STARTED = {"id": 120, "workout_id": 1, "workout_name": "Treino A — Peito, Ombro e Tríceps", "status": "in_progress",
            "started_at": "2025-01-15T18:00:00-03:00", "finished_at": None, "duration_minutes": None,
            "total_volume_kg": 0, "exercises": [_EX_ITEM]}
_FINISHED = {**_STARTED, "status": "completed", "finished_at": "2025-01-15T18:52:00-03:00", "duration_minutes": 52,
             "total_volume_kg": 1944, "exercises": [{**_EX_ITEM, "completed": True, "load_kg": 40.5}]}
_404 = {404: {"description": "Sessão ou treino de outro usuário / inexistente",
              "content": {"application/json": {"example": {"message": "Registro não encontrado."}}}}}
_409_STATE = {409: {"description": "Sessão não está em andamento", "content": {"application/json": {"examples": {
    "finalizada": {"value": {"message": service.ALREADY_FINISHED}},
    "cancelada": {"value": {"message": service.ALREADY_CANCELED}},
}}}}}


def _date_param(field: str, attr: str, value: str | None, errors: dict) -> date | None:
    if value in (None, ""):
        return None
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError:
        errors[field] = [f"O campo {attr} não corresponde ao formato Y-m-d."]
        return None


@router.get("", summary="Histórico paginado (filtros status, from, to)")
def index(
    request: Request,
    db: DbSession,
    user: CurrentUser,
    status_: str | None = Query(None, alias="status", description="in_progress | completed | canceled"),
    from_: str | None = Query(None, alias="from", description="Y-m-d"),
    to: str | None = Query(None, description="Y-m-d"),
    page: int = Query(1, ge=1),
    per_page: int = Query(15, ge=1, le=50),
):
    errors: dict[str, list[str]] = {}
    if status_ not in (None, "") and status_ not in SESSION_STATUSES:
        errors["status"] = ["O campo estado selecionado é inválido."]
    d_from = _date_param("from", "data inicial", from_, errors)
    d_to = _date_param("to", "data final", to, errors)
    if d_from and d_to and d_to < d_from:
        errors["to"] = ["O campo data final deve ser uma data posterior ou igual a data inicial."]
    if errors:
        raise ValidationFailed(errors)
    service.expire_abandoned(db, user)
    return paginate(db, service.history_query(user, status_ or None, d_from, d_to), request, session_list_out, page, per_page)


@router.get("/active", summary="Sessão em andamento (ou data: null)",
            responses={200: {"content": {"application/json": {"examples": {
                "ativa": {"value": {"data": _STARTED}}, "nenhuma": {"value": {"data": None}}}}}}})
def active(db: DbSession, user: CurrentUser):
    session = service.active(db, user)
    return envelope(session_out(session) if session else None)


@router.post(
    "", status_code=status.HTTP_201_CREATED,
    summary="Iniciar treino (RN-32): copia a prescrição; sessão ativa existente -> 409",
    responses={
        201: {"description": "Sessão criada", "content": {"application/json": {"example": {"data": _STARTED}}}},
        **_404,
        409: {"description": "Já existe sessão em andamento",
              "content": {"application/json": {"example": {"message": service.ACTIVE_EXISTS}}}},
        422: {"content": {"application/json": {"example": {
            "message": "O campo treino é obrigatório.", "errors": {"workout_id": ["O campo treino é obrigatório."]}}}}},
    },
    openapi_extra={"requestBody": {"content": {"application/json": {"example": {"workout_id": 1}}}}},
)
def store(body: StartSessionIn, db: DbSession, user: CurrentUser):
    return envelope(session_out(service.start(db, user, body.workout_id)))


@router.get("/{session_id}", summary="Detalhe com exercícios",
            responses={200: {"content": {"application/json": {"example": {"data": _STARTED}}}}, **_404})
def show(session_id: int, db: DbSession, user: CurrentUser):
    return envelope(session_out(service.show(db, user, session_id)))


@router.patch(
    "/{session_id}/exercises/{session_exercise_id}",
    summary="Marcar concluído / informar séries, reps e carga",
    responses={200: {"content": {"application/json": {"example": {"data": {**_EX_ITEM, "completed": True, "load_kg": 40.5}}}}},
               **_404, **_409_STATE},
    openapi_extra={"requestBody": {"content": {"application/json": {"example": {"completed": True, "load_kg": 40.5}}}}},
)
def update_exercise(session_id: int, session_exercise_id: int, body: UpdateSessionExerciseIn, db: DbSession, user: CurrentUser):
    item = service.update_exercise(db, user, session_id, session_exercise_id, body.changes())
    return envelope(session_exercise_out(item))


@router.post(
    "/{session_id}/finish",
    summary="Finalizar (RN-33, §16.3): sessão + volume + atividade planejada do dia numa única transação",
    responses={
        200: {"description": "Sessão finalizada", "content": {"application/json": {"example": {"data": _FINISHED}}}},
        **_404, **_409_STATE,
        422: {"description": "Nenhum exercício concluído", "content": {"application/json": {"example": {
            "message": "Marque ao menos um exercício como concluído.",
            "errors": {"exercises": ["Marque ao menos um exercício como concluído."]}}}}},
    },
)
def finish(session_id: int, db: DbSession, user: CurrentUser):
    return envelope(session_out(service.finish(db, user, session_id)))


@router.post("/{session_id}/cancel", summary="Cancelar (RN-33)",
             responses={200: {"content": {"application/json": {"example": {"data": {**_STARTED, "status": "canceled"}}}}},
                        **_404, **_409_STATE})
def cancel(session_id: int, db: DbSession, user: CurrentUser):
    return envelope(session_out(service.cancel(db, user, session_id)))
