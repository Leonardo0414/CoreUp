"""Tela Evolução (06-api §8, EvolutionController). Cada gráfico tem seu `period`."""

from fastapi import APIRouter, Query

from app.core.deps import CurrentUser, DbSession
from app.core.responses import envelope
from app.schemas.evolution import validate_period
from app.services import evolution_service as evolution

router = APIRouter(prefix="/evolution", tags=["Evolution"])


def _ex(data):
    return {200: {"content": {"application/json": {"example": {"data": data}}}}}


_OVERVIEW = {
    "period": {"key": "3m", "from": "2024-10-10", "to": "2025-02-10"},
    "current": {"weight_kg": 68.4, "waist_cm": 72, "arm_cm": 31, "thigh_cm": 56, "bmi": 23.6, "height_m": 1.68},
    "changes": {"weight_kg": {"absolute": -4.6, "percent": -6.3}, "bmi": {"absolute": -1.6, "percent": -6.3}},
    "average_weekly_workouts": 4.0, "performance_change_percent": 38.7, "primary_goal_type": "gain_muscle",
}


@router.get("/overview", summary="5 StatCards + Resumo do período (3m, 6m, 12m, all)", responses=_ex(_OVERVIEW))
def overview(db: DbSession, user: CurrentUser, period: str | None = Query(None)):
    return envelope(evolution.overview(db, user, validate_period("overview", period)))


@router.get("/weight-chart", summary="Série Evolução do peso (3m, 6m, 12m, all)",
            responses=_ex([{"date": "2025-02-10", "weight_kg": 68.4}]))
def weight_chart(db: DbSession, user: CurrentUser, period: str | None = Query(None)):
    return envelope(evolution.weight_chart(db, user, validate_period("weight-chart", period)))


@router.get("/workout-frequency", summary="Treinos por semana, M22 (4w, 8w, 12w)",
            responses=_ex([{"week_start": "2025-02-10", "label_index": 4, "workouts": 5}]))
def workout_frequency(db: DbSession, user: CurrentUser, period: str | None = Query(None)):
    return envelope(evolution.workout_frequency(db, user, int(validate_period("workout-frequency", period).rstrip("w"))))


@router.get("/monthly-performance", summary="Desempenho mensal, M24/M25 (3m, 6m, 12m)",
            responses=_ex([{"month": "2025-02", "workouts": 18, "volume_kg": 87000}]))
def monthly_performance(db: DbSession, user: CurrentUser, period: str | None = Query(None)):
    return envelope(evolution.monthly_performance(db, user, int(validate_period("monthly-performance", period).rstrip("m"))))
