"""Tela Planejamento: RN-44 a RN-49, M18, M19, M29 (porte de PlanningService.php).
Semanas seg–dom (D-73)."""

from datetime import date, datetime, time, timedelta

from sqlalchemy import case, delete, func, select
from sqlalchemy.orm import Session, selectinload

from app.core.errors import ValidationFailed
from app.models import Meal, PlannedActivity, RoutineActivity, User, Workout, WorkoutSession
from app.schemas.planned_activity import PlannedActivityIn, conflict

# Ordem dos tipos em listas (M29).
TYPE_ORDER = ("workout", "diet", "cardio", "rest")


def type_order(column):
    return case({t: i for i, t in enumerate(TYPE_ORDER)}, value=column)


def _base(user: User):
    return (
        select(PlannedActivity)
        .options(selectinload(PlannedActivity.workout))
        .where(PlannedActivity.user_id == user.id)
    )


def between(db: Session, user: User, start: date, end: date) -> list[PlannedActivity]:
    """Atividades do intervalo, com `completed` derivado (RN-49)."""
    stmt = (
        _base(user)
        .where(PlannedActivity.date.between(start, end))
        .order_by(PlannedActivity.date, type_order(PlannedActivity.type))
    )
    return with_completion(db, user, list(db.scalars(stmt)))


def upcoming(db: Session, user: User, limit: int, today: date) -> list[PlannedActivity]:
    """M29: próximas N atividades a partir de hoje, ordem data → tipo."""
    stmt = (
        _base(user)
        .where(PlannedActivity.date >= today)
        .order_by(PlannedActivity.date, type_order(PlannedActivity.type))
        .limit(limit)
    )
    return list(db.scalars(stmt))


def week_summary(db: Session, user: User, start: date, today: date) -> dict:
    """M18 e M19 de uma semana de 7 dias a partir de `start`."""
    end = start + timedelta(days=6)
    activities = between(db, user, start, end)
    by_type = lambda t: [a for a in activities if a.type == t]  # noqa: E731
    completed = sum(1 for a in activities if a.date <= today and a.completed)
    workouts = by_type("workout")
    return {
        "week_start": start.isoformat(),
        "week_end": end.isoformat(),
        "completed_percent": 0 if not activities else int(_round_half_up(completed / len(activities) * 100)),
        "workouts": {
            "count": len(workouts),
            "letters": sorted({a.workout.letter for a in workouts if a.workout and a.workout.letter}),
        },
        "cardio_sessions": len(by_type("cardio")),
        "diet_days": len({a.date for a in by_type("diet")}),
        "rest_days": len({a.date for a in by_type("rest")}),
    }


def _round_half_up(value: float) -> int:
    # round() do PHP arredonda .5 para longe do zero (Python usa arredondamento bancário).
    return int(value + 0.5)


def count_in_week(db: Session, user: User, start: date) -> int:
    return db.scalar(
        select(func.count()).select_from(PlannedActivity).where(
            PlannedActivity.user_id == user.id,
            PlannedActivity.date.between(start, start + timedelta(days=6)),
        )
    ) or 0


def plan_week(db: Session, user: User, start: date) -> list[PlannedActivity]:
    """RN-45: substitui a semana pelo modelo "Minha rotina" (uma transação)."""
    end = start + timedelta(days=6)
    try:
        db.execute(
            delete(PlannedActivity).where(PlannedActivity.user_id == user.id, PlannedActivity.date.between(start, end))
        )
        routine = db.scalars(select(RoutineActivity).where(RoutineActivity.user_id == user.id)).all()
        db.add_all([
            PlannedActivity(
                user_id=user.id,
                date=start + timedelta(days=r.weekday - 1),
                type=r.type,
                workout_id=r.workout_id,
                duration_minutes=r.duration_minutes,
            )
            for r in routine
        ])
        db.commit()
    except Exception:
        db.rollback()
        raise
    return between(db, user, start, end)


def with_completion(db: Session, user: User, activities: list[PlannedActivity]) -> list[PlannedActivity]:
    """RN-49: workout ⇐ sessão concluída no dia; diet ⇐ refeição no dia; cardio/rest ⇐ completed_at.
    Duas consultas para qualquer quantidade de atividades (sem N+1)."""
    if not activities:
        return activities
    first = min(a.date for a in activities)
    last = max(a.date for a in activities)

    workout_days = {
        started_at.date()
        for started_at in db.scalars(
            select(WorkoutSession.started_at).where(
                WorkoutSession.user_id == user.id,
                WorkoutSession.status == "completed",
                WorkoutSession.started_at.between(datetime.combine(first, time.min), datetime.combine(last, time(23, 59, 59))),
            )
        )
    }
    meal_days = set(
        db.scalars(
            select(Meal.eaten_on).distinct().where(Meal.user_id == user.id, Meal.eaten_on.between(first, last))
        )
    )
    for a in activities:
        if a.type == "workout":
            a.completed = a.date in workout_days
        elif a.type == "diet":
            a.completed = a.date in meal_days
        else:
            a.completed = a.completed_at is not None
    return activities


# --------------------------------------------------------------------------- validação (SavePlannedActivityRequest)


def check_workout_id(db: Session, user: User, type_: str, workout_id: int | None, field: str, errors: dict) -> None:
    """required_if:type,workout | prohibited_unless:type,workout | exists (treino do usuário)."""
    if type_ == "workout":
        if workout_id is None:
            errors.setdefault(field, []).append("Selecione o treino.")
        elif db.scalar(select(Workout.id).where(Workout.id == workout_id, Workout.user_id == user.id)) is None:
            errors.setdefault(field, []).append("Treino não encontrado.")
    elif workout_id is not None:
        errors.setdefault(field, []).append("Só atividades de treino têm um treino associado.")


def validate_activity(db: Session, user: User, body: PlannedActivityIn, ignore_id: int | None = None) -> None:
    errors: dict[str, list[str]] = {}
    check_workout_id(db, user, body.type, body.workout_id, "workout_id", errors)
    if errors:
        raise ValidationFailed(errors)

    stmt = select(PlannedActivity.type).where(PlannedActivity.user_id == user.id, PlannedActivity.date == body.date)
    if ignore_id is not None:
        stmt = stmt.where(PlannedActivity.id != ignore_id)
    message = conflict(body.type, list(db.scalars(stmt)))
    if message:
        raise ValidationFailed({"type": [message]})


def activity_attributes(body: PlannedActivityIn) -> dict:
    return {
        "date": body.date,
        "type": body.type,
        "workout_id": body.workout_id if body.type == "workout" else None,
        "duration_minutes": body.duration_minutes if body.type == "cardio" else None,
    }
