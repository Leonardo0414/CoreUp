"""Resumo nutricional do dia (06-api §7, NutritionSummaryController)."""

from fastapi import APIRouter, Query

from app.core.deps import CurrentUser, DbSession
from app.core.responses import envelope
from app.schemas.nutrition import validate_summary_date
from app.services import nutrition_service

router = APIRouter(prefix="/nutrition", tags=["Nutrition"])

_EXAMPLE = {
    "date": "2025-01-15", "calories_consumed": 2150, "calorie_goal": 2700, "goal_percent": 80, "goal_percent_change_pp": 4,
    "macros": {"protein": {"grams": 135, "percent": 25}, "carbs": {"grams": 270, "percent": 50}, "fat": {"grams": 60, "percent": 25}},
    "meals_count": 4,
}


@router.get(
    "/daily-summary",
    summary="StatCards, anel e macros do dia (M06–M10)",
    responses={200: {"content": {"application/json": {"example": {"data": _EXAMPLE}}}}},
)
def daily_summary(db: DbSession, user: CurrentUser, date: str | None = Query(None, description="Y-m-d, padrão hoje")):
    return envelope(nutrition_service.daily(db, user, validate_summary_date(date)))
