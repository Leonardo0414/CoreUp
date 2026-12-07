"""Metas: RN-41 (exatamente uma principal) e RN-42 (máx. 5 ativas)."""

from datetime import date

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.core.errors import Forbidden, ValidationFailed
from app.models import Goal, User
from app.schemas.goal import GoalIn

MAX_ACTIVE = 5


def active_count(db: Session, user: User) -> int:
    return db.scalar(
        select(func.count()).select_from(Goal).where(Goal.user_id == user.id, Goal.achieved_at.is_(None))
    ) or 0


def validate(db: Session, user: User, data: GoalIn, today: date, creating: bool) -> None:
    errors: dict[str, list[str]] = {}
    if data.is_continuous is False and data.due_date is None:
        errors["due_date"] = ["Informe o prazo ou marque a meta como contínua."]
    elif data.is_continuous is True and data.due_date is not None:
        errors["due_date"] = ["Meta contínua não tem prazo."]
    elif data.due_date is not None and not data.due_date > today:
        errors["due_date"] = ["O prazo deve ser uma data futura."]
    if creating and active_count(db, user) >= MAX_ACTIVE:
        errors.setdefault("title", []).append("Você pode ter no máximo 5 metas ativas.")
    if errors:
        raise ValidationFailed(errors)


def _attributes(data: GoalIn) -> dict:
    return {
        "title": data.title,
        "type": data.type,
        "target_value": data.target_value,
        "is_continuous": data.is_continuous,
        "due_date": None if data.is_continuous else data.due_date,
    }


def _make_primary(db: Session, user: User, goal: Goal) -> None:
    # Desmarca a anterior antes (índice único parcial em is_primary).
    db.execute(
        update(Goal).where(Goal.user_id == user.id, Goal.id != goal.id, Goal.is_primary.is_(True)).values(is_primary=False)
    )
    goal.is_primary = True
    db.flush()


def create(db: Session, user: User, data: GoalIn) -> Goal:
    try:
        goal = Goal(user_id=user.id, is_primary=False, **_attributes(data))
        db.add(goal)
        db.flush()
        has_primary = db.scalar(select(Goal.id).where(Goal.user_id == user.id, Goal.is_primary.is_(True)).limit(1))
        if data.is_primary or has_primary is None:
            _make_primary(db, user, goal)
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(goal)
    return goal


def update_goal(db: Session, user: User, goal: Goal, data: GoalIn) -> Goal:
    """`is_primary: false` na principal é ignorado (D-86): troca só elegendo outra."""
    try:
        for key, value in _attributes(data).items():
            setattr(goal, key, value)
        if data.is_primary:
            _make_primary(db, user, goal)
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(goal)
    return goal


def make_primary(db: Session, user: User, goal: Goal) -> Goal:
    try:
        _make_primary(db, user, goal)
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(goal)
    return goal


def delete(db: Session, goal: Goal) -> None:
    if goal.is_primary:
        raise Forbidden("Não é possível excluir a meta principal.")
    db.delete(goal)
    db.commit()
