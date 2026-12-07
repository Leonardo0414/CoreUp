"""M06–M10: resumo nutricional do dia (tela Alimentação). Porte do NutritionSummaryService."""

from datetime import date, timedelta
from decimal import Decimal
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Meal, User
from app.services.bmi import php_round_int

KCAL_PER_GRAM = {"protein": 4, "carbs": 4, "fat": 9}


def daily(db: Session, user: User, day: date) -> dict[str, Any]:
    goal = int(user.profile.daily_calorie_goal) if user.profile and user.profile.daily_calorie_goal is not None else 2000
    yesterday = day - timedelta(days=1)

    rows = db.execute(
        select(
            Meal.eaten_on,
            func.sum(Meal.calories),
            func.sum(Meal.protein_g),
            func.sum(Meal.carbs_g),
            func.sum(Meal.fat_g),
            func.count(),
        )
        .where(Meal.user_id == user.id, Meal.eaten_on.between(yesterday, day))
        .group_by(Meal.eaten_on)
    ).all()
    totals = {r[0]: r for r in rows}
    cur = totals.get(day)
    prev = totals.get(yesterday)

    consumed = int(cur[1] or 0) if cur else 0
    percent = _goal_percent(consumed, goal)
    previous_percent = _goal_percent(int(prev[1] or 0) if prev else 0, goal)

    return {
        "date": day.isoformat(),
        "calories_consumed": consumed,
        "calorie_goal": goal,
        "goal_percent": percent,
        "goal_percent_change_pp": percent - previous_percent,
        "macros": macros({
            "protein": Decimal(cur[2] or 0) if cur else Decimal(0),
            "carbs": Decimal(cur[3] or 0) if cur else Decimal(0),
            "fat": Decimal(cur[4] or 0) if cur else Decimal(0),
        }),
        "meals_count": int(cur[5]) if cur else 0,
    }


def _goal_percent(consumed: int, goal: int) -> int:
    return php_round_int(Decimal(consumed) / goal * 100) if goal > 0 else 0


def macros(grams: dict[str, Decimal]) -> dict[str, dict[str, int]]:
    """M09 (gramas inteiros) e M10 (% por kcal, método do maior resto: soma 100, nunca negativo)."""
    kcal = {k: v * KCAL_PER_GRAM[k] for k, v in grams.items()}
    total = sum(kcal.values(), Decimal(0))
    percents = dict.fromkeys(grams, 0)

    if total > 0:
        remainders: dict[str, Decimal] = {}
        for key, value in kcal.items():
            exact = value / total * 100
            percents[key] = int(exact)  # floor (valores não negativos)
            remainders[key] = exact - percents[key]
        missing = 100 - sum(percents.values())
        # arsort estável: empate mantém a ordem protein, carbs, fat.
        for key in sorted(remainders, key=lambda k: -remainders[k])[:missing]:
            percents[key] += 1

    return {k: {"grams": php_round_int(grams[k]), "percent": percents[k]} for k in grams}
