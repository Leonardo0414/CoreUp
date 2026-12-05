"""Planejamento: próximas atividades, resumo da semana e "Planejar semana" (§9)."""

from datetime import date, timedelta

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from app.core.deps import CurrentUser, DbSession
from app.core.errors import ValidationFailed
from app.core.responses import envelope
from app.core.timeutils import today
from app.schemas.planned_activity import planned_activity_out
from app.schemas.planning import MONDAY_MESSAGE, PlanWeekIn
from app.services import planning_service

router = APIRouter(prefix="/planning", tags=["Planning"])


@router.get("/upcoming", summary="Próximas atividades (M29)")
def upcoming(db: DbSession, user: CurrentUser, limit: int | None = Query(None)):
    if limit is not None and not 1 <= limit <= 10:
        raise ValidationFailed({"limit": ["O campo limite deve estar entre 1 e 10."]})
    items = planning_service.upcoming(db, user, limit or 4, today())
    return envelope([planned_activity_out(a, upcoming=True) for a in items])


@router.get("/week-summary", summary="Resumo da semana (M18, M19)")
def week_summary(db: DbSession, user: CurrentUser, week_start: date | None = Query(None)):
    if week_start is not None and week_start.weekday() != 0:
        raise ValidationFailed({"week_start": [MONDAY_MESSAGE]})
    current = today()
    start = week_start or current - timedelta(days=current.weekday())
    return envelope(planning_service.week_summary(db, user, start, current))


@router.post(
    "/plan-week",
    responses={409: {"content": {"application/json": {"example": {"message": "Já existem atividades nesta semana.", "existing_count": 9}}}}},
    summary="Planejar semana a partir da rotina (RN-45)",
)
def plan_week(body: PlanWeekIn, db: DbSession, user: CurrentUser):
    existing = planning_service.count_in_week(db, user, body.week_start)
    if existing > 0 and not body.replace:
        return JSONResponse({"message": "Já existem atividades nesta semana.", "existing_count": existing}, status_code=409)
    return envelope([planned_activity_out(a) for a in planning_service.plan_week(db, user, body.week_start)])
