"""Tela Início: M11–M17, M20, M21; RN-36, RN-51 a RN-55 (porte do DashboardService).

Semanas seg–dom (D-73). As partes de PlanningService::between/withCompletion e WorkoutSessionService::active
usadas aqui foram reproduzidas localmente para não depender de módulos de outros devs.
"""

from collections import defaultdict
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from typing import Any

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session, selectinload

from app.core.timeutils import now, today
from app.models import Meal, PlannedActivity, User, WorkoutSession
from app.services import evolution_service
from app.services.bmi import php_round, php_round_int

ABANDON_AFTER_HOURS = 4


def build(db: Session, user: User) -> dict[str, Any]:
    t = today()
    ws = t - timedelta(days=t.weekday())
    we = ws + timedelta(days=6)
    upper = min(datetime.combine(we, time(23, 59, 59)), now())

    week_sessions = db.execute(
        select(WorkoutSession.started_at, WorkoutSession.duration_minutes).where(
            WorkoutSession.user_id == user.id,
            WorkoutSession.status == "completed",
            WorkoutSession.started_at.between(datetime.combine(ws, time.min), upper),
        )
    ).all()

    profile = user.profile
    weekly_goal = int(profile.weekly_workout_goal or 0) if profile else 0
    calorie_goal = int(profile.daily_calorie_goal or 2000) if profile else 2000
    completed = len(week_sessions)

    calories = _calories(db, user, ws)
    average, previous_average = calories["average"], calories["previous_average"]
    performance = _monthly_performance_change(db, user)
    streak, streak_change = _streak(db, user, t)

    activities = _activities_between(db, user, ws, we)
    planned_workouts = sum(1 for a, _ in activities if a.type == "workout")

    return {
        "today": t.isoformat(),
        "greeting_name": user.name.strip().split(" ")[0],
        "stats": {
            "weekly_workouts": {"completed": completed, "goal": weekly_goal, "percent": _percent(completed, weekly_goal)},
            "average_daily_calories": {
                "value": average,
                "change_percent": php_round_int(Decimal(average - previous_average) / previous_average * 100)
                if previous_average > 0 else None,
            },
            "monthly_evolution": {"metric": "performance", "change_percent": performance},
            "streak": {"days": streak, "change_days": streak_change},
        },
        "today_workout": _today_workout(db, user, t),
        "weekly_activity": _weekly_activity(activities, ws),
        "week_summary": {
            "percent": _percent(completed, planned_workouts),
            "workouts_completed": completed,
            "workouts_planned": planned_workouts,
            "training_minutes": sum(int(d or 0) for _, d in week_sessions),
            "calories_consumed": calories["total"],
        },
        "highlights": {
            "streak_days": streak,
            "streak_change_days": streak_change,
            "performance_change_percent": performance,
            "average_daily_calories": average,
            "calories_on_target": average > 0 and abs(average - calorie_goal) <= 0.1 * calorie_goal,
        },
    }


def _percent(done: int, total: int) -> int:
    return php_round_int(Decimal(done) / total * 100) if total > 0 else 0


def _calories(db: Session, user: User, ws: date) -> dict[str, int]:
    """M12, M13 e total consumido na semana (D-13): semana atual e anterior numa consulta."""
    rows = db.execute(
        select(Meal.eaten_on, func.sum(Meal.calories))
        .where(Meal.user_id == user.id, Meal.eaten_on.between(ws - timedelta(weeks=1), ws + timedelta(days=6)))
        .group_by(Meal.eaten_on)
    ).all()
    current = [int(c or 0) for d, c in rows if d >= ws]
    previous = [int(c or 0) for d, c in rows if d < ws]

    def avg(values: list[int]) -> int:
        return php_round_int(Decimal(sum(values)) / len(values)) if values else 0

    return {"average": avg(current), "previous_average": avg(previous), "total": sum(current)}


def _monthly_performance_change(db: Session, user: User) -> float | None:
    """M15 com D-12 (desempenho): volume do mês atual vs. anterior (D-90)."""
    previous, current = (m["volume_kg"] for m in evolution_service.monthly_performance(db, user, 2))
    return php_round(Decimal(current - previous) / previous * 100, 1) if previous > 0 else None


def _streak(db: Session, user: User, t: date) -> tuple[int, int]:
    """M16 e M17: dia ativo = sessão concluída ou refeição (RN-54)."""
    meal_days = set(db.scalars(select(Meal.eaten_on).where(Meal.user_id == user.id, Meal.eaten_on <= t).distinct()))
    session_days = {
        at.date() for at in db.scalars(
            select(WorkoutSession.started_at).where(
                WorkoutSession.user_id == user.id, WorkoutSession.status == "completed", WorkoutSession.started_at <= now()
            )
        )
    }
    active = sorted(meal_days | session_days)
    is_active = set(active)

    end = t if t in is_active else t - timedelta(days=1)
    current = 0
    while end - timedelta(days=current) in is_active:
        current += 1

    # Maior sequência encerrada dentro do mês anterior.
    month_start = t.replace(day=1)
    prev_end = month_start - timedelta(days=1)
    prev_start = prev_end.replace(day=1)
    best = run = 0
    last: date | None = None
    for day in active:
        run = run + 1 if last is not None and last + timedelta(days=1) == day else 1
        last = day
        if day + timedelta(days=1) not in is_active and prev_start <= day <= prev_end:
            best = max(best, run)
    return current, current - best


def _activities_between(db: Session, user: User, start: date, end: date) -> list[tuple[PlannedActivity, bool]]:
    """PlanningService::between + withCompletion: (atividade, concluída)."""
    activities = list(db.scalars(
        select(PlannedActivity)
        .where(PlannedActivity.user_id == user.id, PlannedActivity.date.between(start, end))
        .order_by(PlannedActivity.date)
    ))
    if not activities:
        return []
    lo = min(a.date for a in activities)
    hi = max(a.date for a in activities)
    workout_days = {
        at.date() for at in db.scalars(
            select(WorkoutSession.started_at).where(
                WorkoutSession.user_id == user.id,
                WorkoutSession.status == "completed",
                WorkoutSession.started_at.between(datetime.combine(lo, time.min), datetime.combine(hi, time(23, 59, 59))),
            )
        )
    }
    meal_days = set(db.scalars(select(Meal.eaten_on).where(Meal.user_id == user.id, Meal.eaten_on.between(lo, hi)).distinct()))

    def done(a: PlannedActivity) -> bool:
        if a.type == "workout":
            return a.date in workout_days
        if a.type == "diet":
            return a.date in meal_days
        return a.completed_at is not None

    return [(a, done(a)) for a in activities]


def _active_session_id(db: Session, user: User) -> int | None:
    """WorkoutSessionService::active: expira sessões abandonadas (> 4 h) e devolve a em andamento."""
    db.execute(
        update(WorkoutSession)
        .where(
            WorkoutSession.user_id == user.id,
            WorkoutSession.status == "in_progress",
            WorkoutSession.started_at < now() - timedelta(hours=ABANDON_AFTER_HOURS),
        )
        .values(status="canceled", updated_at=now())
    )
    db.commit()
    return db.scalar(
        select(WorkoutSession.id).where(WorkoutSession.user_id == user.id, WorkoutSession.status == "in_progress").limit(1)
    )


def _today_workout(db: Session, user: User, t: date) -> dict[str, Any]:
    """RN-36 (D-14): treino planejado para hoje; senão descanso ou nenhum."""
    activities = list(db.scalars(
        select(PlannedActivity)
        .where(PlannedActivity.user_id == user.id, PlannedActivity.date == t, PlannedActivity.type.in_(("workout", "rest")))
        .options(selectinload(PlannedActivity.workout))
    ))
    planned = next((a for a in activities if a.type == "workout" and a.workout is not None), None)
    workout = planned.workout if planned else None

    if workout:
        status = "workout"
    elif any(a.type == "rest" for a in activities):
        status = "rest"
    else:
        status = "none"

    return {
        "status": status,
        "training_plan": user.profile.training_plan if user.profile else None,
        "workout": {
            "id": workout.id,
            "letter": workout.letter,
            "name": workout.name,
            "description": workout.description,
            "level": workout.level,
            "estimated_minutes": workout.estimated_minutes,
            "exercises_count": len(workout.workout_exercises),
            "image_url": workout.image_url,
        } if workout else None,
        "active_session_id": _active_session_id(db, user),
    }


def _weekly_activity(activities: list[tuple[PlannedActivity, bool]], ws: date) -> list[dict[str, Any]]:
    """M21: por dia seg–dom, concluídas / planejadas (RN-49); dia sem planejamento = 0."""
    by_day: defaultdict[date, list[bool]] = defaultdict(list)
    for a, done in activities:
        by_day[a.date].append(done)
    result = []
    for offset in range(7):
        d = ws + timedelta(days=offset)
        flags = by_day.get(d, [])
        result.append({"date": d.isoformat(), "weekday": offset + 1, "percent": _percent(sum(flags), len(flags))})
    return result
