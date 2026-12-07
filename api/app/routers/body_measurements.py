"""Avaliações corporais (06-api §8, BodyMeasurementController). {measurement} de outro usuário → 404."""

from fastapi import APIRouter, Query, Request, Response, status
from fastapi.responses import JSONResponse
from sqlalchemy import select

from app.core.deps import CurrentUser, DbSession
from app.core.errors import NotFound, ValidationFailed
from app.core.responses import envelope, paginate
from app.models import BodyMeasurement, Profile, User
from app.schemas.body_measurement import (
    EXAMPLE,
    BodyMeasurementIn,
    measurement_out,
    unique_date_error,
    validate_list_query,
    validate_measurement,
)
from app.services import evolution_service as evolution

router = APIRouter(prefix="/body-measurements", tags=["Body measurements"])

_ITEM = {
    "id": 5, "measured_at": "2025-02-10", "weight_kg": 68.4, "waist_cm": 72.0, "arm_cm": 31.0, "thigh_cm": 56.0,
    "bmi": 23.6, "weight_change": {"absolute": -1.1, "percent": -1.6}, "is_latest": True,
}
_BODY = {"requestBody": {"content": {"application/json": {"example": EXAMPLE}}}}
_ONE = {"content": {"application/json": {"example": {"data": _ITEM}}}}


def _height(user: User):
    return user.profile.height_m if user.profile else None


def _find(db: DbSession, user: User, measurement_id: str) -> BodyMeasurement:
    if not measurement_id.isdigit():
        raise NotFound()
    m = db.scalar(select(BodyMeasurement).where(BodyMeasurement.id == int(measurement_id), BodyMeasurement.user_id == user.id))
    if m is None:
        raise NotFound()
    return m


def _data(body: BodyMeasurementIn | None) -> dict:
    return body.model_dump() if body is not None else validate_measurement({})


def _update_height(db: DbSession, user: User, height) -> None:
    """Altura fica no perfil (RN-25, D-70)."""
    if height is None:
        return
    if user.profile is None:
        db.add(Profile(user_id=user.id, height_m=height))
        db.flush()
        db.refresh(user)
    else:
        user.profile.height_m = height


def _resource(db: DbSession, user: User, measurement_id: int) -> dict:
    db.refresh(user)
    row = evolution.find_with_previous(db, user, measurement_id)
    if row is None:
        raise NotFound()
    return measurement_out(row, _height(user))


@router.get(
    "",
    summary="Histórico paginado com IMC e variação (M01, M05)",
    responses={200: {"content": {"application/json": {"example": {
        "data": [_ITEM], "links": {"first": "…?page=1", "last": "…?page=1", "prev": None, "next": None},
        "meta": {"current_page": 1, "from": 1, "last_page": 1, "per_page": 15, "to": 1, "total": 1},
    }}}}},
)
def index(
    request: Request,
    db: DbSession,
    user: CurrentUser,
    per_page: str | None = Query(None),
    sort: str | None = Query(None, description="measured_at, -measured_at, bmi, -bmi"),
    page: str | None = Query(None),
):
    pp, order = validate_list_query(per_page, sort)
    page_number = int(page) if page and page.isdigit() and int(page) > 0 else 1
    height = _height(user)
    return paginate(
        db, evolution.history_stmt(user, order), request, lambda row: measurement_out(row, height),
        page_number, pp, scalars=False,
    )


@router.post(
    "", summary="Atualizar medidas: data nova → 201; data existente substitui (RN-23) → 200",
    openapi_extra=_BODY, responses={201: _ONE, 200: _ONE},
)
def store(db: DbSession, user: CurrentUser, body: BodyMeasurementIn | None = None):
    data = _data(body)
    measures = {k: data[k] for k in ("weight_kg", "waist_cm", "arm_cm", "thigh_cm")}
    _update_height(db, user, data["height_m"])
    m = db.scalar(
        select(BodyMeasurement).where(BodyMeasurement.user_id == user.id, BodyMeasurement.measured_at == data["measured_at"])
    )
    created = m is None
    if created:
        m = BodyMeasurement(user_id=user.id, measured_at=data["measured_at"], **measures)
        db.add(m)
    else:
        for key, value in measures.items():
            setattr(m, key, value)
    db.commit()
    return JSONResponse(
        envelope(_resource(db, user, m.id)), status_code=status.HTTP_201_CREATED if created else status.HTTP_200_OK
    )


@router.put("/{measurement_id}", summary="Corrigir avaliação", openapi_extra=_BODY, responses={200: _ONE})
def update(measurement_id: str, db: DbSession, user: CurrentUser, body: BodyMeasurementIn | None = None):
    m = _find(db, user, measurement_id)
    data = _data(body)
    clash = db.scalar(
        select(BodyMeasurement.id).where(
            BodyMeasurement.user_id == user.id,
            BodyMeasurement.measured_at == data["measured_at"],
            BodyMeasurement.id != m.id,
        )
    )
    if clash is not None:
        raise ValidationFailed(unique_date_error())
    _update_height(db, user, data["height_m"])
    m.measured_at = data["measured_at"]
    for key in ("weight_kg", "waist_cm", "arm_cm", "thigh_cm"):
        setattr(m, key, data[key])
    db.commit()
    return envelope(_resource(db, user, m.id))


@router.delete("/{measurement_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Excluir")
def destroy(measurement_id: str, db: DbSession, user: CurrentUser):
    db.delete(_find(db, user, measurement_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
