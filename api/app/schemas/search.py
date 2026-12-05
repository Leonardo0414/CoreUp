"""Busca global (§13): serializadores dos grupos."""

from app.core.timeutils import iso_date
from app.models import Exercise, Goal, Meal, Workout

SEARCH_EXAMPLE = {
    "data": {
        "workouts": [{"id": 1, "letter": "A", "name": "Peito, Ombro e Tríceps"}],
        "exercises": [{"id": 1, "slug": "supino-reto", "name": "Supino reto"}],
        "meals": [{"id": 302, "type": "lunch", "eaten_on": "2025-01-15", "description": None, "calories": 750}],
        "goals": [{"id": 1, "title": "Ganhar massa muscular"}],
    }
}


def workout_hit(w: Workout) -> dict:
    return {"id": w.id, "letter": w.letter, "name": w.name}


def exercise_hit(e: Exercise) -> dict:
    return {"id": e.id, "slug": e.slug, "name": e.name}


def meal_hit(m: Meal) -> dict:
    return {"id": m.id, "type": m.type, "eaten_on": iso_date(m.eaten_on), "description": m.description, "calories": m.calories}


def goal_hit(g: Goal) -> dict:
    return {"id": g.id, "title": g.title}
