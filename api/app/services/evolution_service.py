"""Tela Evolução: M01, M03–M05, M22–M26 (porte do EvolutionService).

Período "Nm" = de hoje − N meses até hoje (D-18); semanas seg–dom (D-73).
"""

import calendar
from collections import Counter, defaultdict
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from typing import Any

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, aliased

from app.core.timeutils import now, today
from app.models import BodyMeasurement, Goal, User, WorkoutSession
from app.services import bmi
from app.services.bmi import php_round

MEASURES = ("weight_kg", "waist_cm", "arm_cm", "thigh_cm")


# ---------------------------------------------------------------------- datas


def sub_months(d: date, months: int) -> date:
    """subMonthsNoOverflow do Carbon (dia limitado ao fim do mês)."""
    total = d.year * 12 + (d.month - 1) - months
    year, month = divmod(total, 12)
    month += 1
    return date(year, month, min(d.day, calendar.monthrange(year, month)[1]))


def week_start(d: date) -> date:
    return d - timedelta(days=d.weekday())


def period_start(period: str) -> date | None:
    return None if period == "all" else sub_months(today(), int(period.rstrip("mw")))


# ---------------------------------------------------------------------- endpoints


def overview(db: Session, user: User, period: str) -> dict[str, Any]:
    t = today()
    measurements = _measurements_in(db, user, period)
    start = period_start(period) or _all_start(db, user)
    height = user.profile.height_m if user.profile else None

    current: dict[str, Any] | None = None
    changes: dict[str, Any] | None = None
    if measurements:
        current = {"height_m": None if height is None else float(height)}
        changes = {}
        for field in MEASURES:
            first, last = _first_and_last(measurements, field)
            current[field] = last
            changes[field] = _change(first, last)
        first_w, last_w = _first_and_last(measurements, "weight_kg")
        current["bmi"] = bmi.calculate(last_w, height)
        changes["bmi"] = _change(bmi.calculate(first_w, height), current["bmi"])

    volumes = _performance_volumes(db, user, period, start)

    return {
        "period": {"key": period, "from": start.isoformat(), "to": t.isoformat()},
        "current": current,
        "changes": changes,
        "average_weekly_workouts": _average_weekly_workouts(db, user, start, t),
        "performance_change_percent": _percent_change(volumes[0] if volumes else 0, volumes[-1] if volumes else 0),
        "primary_goal_type": db.scalar(select(Goal.type).where(Goal.user_id == user.id, Goal.is_primary.is_(True)).limit(1)),
    }


def weight_chart(db: Session, user: User, period: str) -> list[dict[str, Any]]:
    return [{"date": m.measured_at.isoformat(), "weight_kg": float(m.weight_kg)} for m in _measurements_in(db, user, period)]


def _completed_sessions(db: Session, user: User, start: datetime, end: datetime | None = None) -> list[tuple[datetime, Decimal]]:
    stmt = select(WorkoutSession.started_at, WorkoutSession.total_volume_kg).where(
        WorkoutSession.user_id == user.id,
        WorkoutSession.status == "completed",
        WorkoutSession.started_at <= (end or now()),
        WorkoutSession.started_at >= start,
    )
    return [(r[0], r[1]) for r in db.execute(stmt)]


def workout_frequency(db: Session, user: User, weeks: int) -> list[dict[str, Any]]:
    """M22: sessões concluídas por semana, a atual incluída (D-71)."""
    first_week = week_start(today()) - timedelta(weeks=weeks - 1)
    counts = Counter(week_start(at.date()) for at, _ in _completed_sessions(db, user, datetime.combine(first_week, time.min)))
    result = []
    for index in range(1, weeks + 1):
        ws = first_week + timedelta(weeks=index - 1)
        result.append({"week_start": ws.isoformat(), "label_index": index, "workouts": counts.get(ws, 0)})
    return result


def monthly_performance(db: Session, user: User, months: int) -> list[dict[str, Any]]:
    """M24 e M25 por mês, últimos N meses (o atual incluído)."""
    first_month = sub_months(today().replace(day=1), months - 1)
    workouts: Counter[str] = Counter()
    volume: defaultdict[str, Decimal] = defaultdict(Decimal)
    for at, vol in _completed_sessions(db, user, datetime.combine(first_month, time.min)):
        key = at.strftime("%Y-%m")
        workouts[key] += 1
        volume[key] += vol or Decimal(0)

    result = []
    for offset in range(months):
        key = sub_months(first_month, -offset).strftime("%Y-%m")
        result.append({"month": key, "workouts": workouts.get(key, 0), "volume_kg": int(php_round(volume.get(key, Decimal(0))))})
    return result


# ---------------------------------------------------------------------- histórico (M05)


def measurements_with_previous(user: User) -> tuple[Select, Any]:
    """Avaliações do usuário com o peso da anterior (LAG) e a data da mais recente.

    Devolve (stmt, entidade aliased); cada linha é (BodyMeasurement, previous_weight_kg, latest_measured_at).
    """
    base = (
        select(
            BodyMeasurement,
            func.lag(BodyMeasurement.weight_kg).over(order_by=BodyMeasurement.measured_at).label("previous_weight_kg"),
            func.max(BodyMeasurement.measured_at).over().label("latest_measured_at"),
        )
        .where(BodyMeasurement.user_id == user.id)
        .subquery()
    )
    bm = aliased(BodyMeasurement, base)
    return select(bm, base.c.previous_weight_kg, base.c.latest_measured_at), bm


def history_stmt(user: User, sort: str) -> Select:
    stmt, bm = measurements_with_previous(user)
    # Com altura única (D-49), ordenar por IMC = ordenar por peso.
    column = bm.weight_kg if sort.lstrip("-") == "bmi" else bm.measured_at
    return stmt.order_by(column.desc() if sort.startswith("-") else column.asc(), bm.measured_at.desc())


def find_with_previous(db: Session, user: User, measurement_id: int) -> Any:
    stmt, bm = measurements_with_previous(user)
    return db.execute(stmt.where(bm.id == measurement_id)).first()


# ---------------------------------------------------------------------- auxiliares


def _all_start(db: Session, user: User) -> date:
    """Início do período "Tudo" (D-89): a mais antiga entre a primeira avaliação e a primeira sessão concluída."""
    first_m = db.scalar(select(func.min(BodyMeasurement.measured_at)).where(BodyMeasurement.user_id == user.id))
    first_s = db.scalar(
        select(func.min(WorkoutSession.started_at)).where(
            WorkoutSession.user_id == user.id, WorkoutSession.status == "completed"
        )
    )
    dates = [d for d in (first_m, first_s.date() if first_s else None) if d is not None]
    return min(dates) if dates else today()


def _performance_volumes(db: Session, user: User, period: str, start: date) -> list[int]:
    """Volumes mensais usados no M26 (05 M26 e D-89)."""
    if period != "all":
        return [m["volume_kg"] for m in monthly_performance(db, user, int(period.rstrip("m"))) if m["volume_kg"]]

    t = today()
    diff = (t.year - start.year) * 12 + (t.month - start.month)
    months = monthly_performance(db, user, diff + 1)
    with_volume = [m["volume_kg"] for m in months if m["volume_kg"]]
    # Só meses completos: sem o mês parcial inicial e sem o mês corrente.
    complete = [m["volume_kg"] for m in months[(0 if start.day == 1 else 1):-1] if m["volume_kg"]]
    return complete if len(complete) >= 2 else with_volume


def _measurements_in(db: Session, user: User, period: str) -> list[BodyMeasurement]:
    stmt = select(BodyMeasurement).where(BodyMeasurement.user_id == user.id, BodyMeasurement.measured_at <= today())
    start = period_start(period)
    if start is not None:
        stmt = stmt.where(BodyMeasurement.measured_at >= start)
    return list(db.scalars(stmt.order_by(BodyMeasurement.measured_at)))


def _first_and_last(measurements: list[BodyMeasurement], field: str) -> tuple[float | None, float | None]:
    values = [getattr(m, field) for m in measurements if getattr(m, field) is not None]
    return (float(values[0]), float(values[-1])) if values else (None, None)


def _change(first: float | None, last: float | None) -> dict[str, Any] | None:
    """M03 e M04."""
    if first is None or last is None:
        return None
    return {"absolute": php_round(Decimal(str(last)) - Decimal(str(first)), 1), "percent": _percent_change(first, last)}


def _percent_change(first: float | int, last: float | int) -> float | None:
    if first == 0:
        return None
    f, l_ = Decimal(str(first)), Decimal(str(last))
    return php_round((l_ - f) / f * 100, 1)


def _average_weekly_workouts(db: Session, user: User, start: date, end: date) -> float:
    """M23: sessões concluídas no período / semanas do período."""
    upper = min(datetime.combine(end, time(23, 59, 59)), now())
    count = db.scalar(
        select(func.count()).select_from(WorkoutSession).where(
            WorkoutSession.user_id == user.id,
            WorkoutSession.status == "completed",
            WorkoutSession.started_at.between(datetime.combine(start, time.min), upper),
        )
    ) or 0
    weeks = max(1, ((end - start).days + 1) / 7)
    return php_round(Decimal(count) / Decimal(str(weeks)), 1)
