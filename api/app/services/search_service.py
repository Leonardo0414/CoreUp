"""Busca global da Topbar (§13, RN-56): até 5 itens por grupo, ILIKE sem diferenciar maiúsculas."""

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models import Exercise, Goal, Meal, User, Workout
from app.schemas.search import exercise_hit, goal_hit, meal_hit, workout_hit

LIMIT = 5


def _like(q: str) -> str:
    return "%" + q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"


def search(db: Session, user: User, q: str) -> dict:
    like = _like(q)
    workouts = db.scalars(select(Workout).where(Workout.user_id == user.id, Workout.name.ilike(like, escape="\\")).limit(LIMIT))
    exercises = db.scalars(
        select(Exercise).where(Exercise.is_active.is_(True), Exercise.name.ilike(like, escape="\\")).limit(LIMIT)
    )
    meals = db.scalars(
        select(Meal)
        .where(Meal.user_id == user.id, or_(Meal.description.ilike(like, escape="\\"), Meal.type.ilike(like, escape="\\")))
        .order_by(Meal.eaten_on.desc())
        .limit(LIMIT)
    )
    goals = db.scalars(select(Goal).where(Goal.user_id == user.id, Goal.title.ilike(like, escape="\\")).limit(LIMIT))
    return {
        "workouts": [workout_hit(w) for w in workouts],
        "exercises": [exercise_hit(e) for e in exercises],
        "meals": [meal_hit(m) for m in meals],
        "goals": [goal_hit(g) for g in goals],
    }
