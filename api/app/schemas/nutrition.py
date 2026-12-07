"""Query de GET /nutrition/daily-summary (DailySummaryRequest)."""

from datetime import date

from app.core.timeutils import today
from app.schemas.meal import Rules


def validate_summary_date(value: str | None) -> date:
    r = Rules({"date": value}, {"date": "data"}, {"date.before_or_equal": "A data não pode ser futura."})
    parsed = r.date("date", not_future=True)
    r.check()
    return parsed or today()
