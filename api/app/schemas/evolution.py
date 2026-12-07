"""Query `period` das rotas de Evolução (EvolutionPeriodRequest): valores aceitos e padrão por rota."""

from app.schemas.meal import Rules

PERIODS: dict[str, tuple[tuple[str, ...], str]] = {
    "overview": (("3m", "6m", "12m", "all"), "3m"),
    "weight-chart": (("3m", "6m", "12m", "all"), "3m"),
    "workout-frequency": (("4w", "8w", "12w"), "4w"),
    "monthly-performance": (("3m", "6m", "12m"), "3m"),
}


def validate_period(route: str, value: str | None) -> str:
    accepted, default = PERIODS[route]
    r = Rules({"period": value}, {"period": "período"})
    period = r.enum("period", accepted, rule="in")
    r.check()
    return period or default
