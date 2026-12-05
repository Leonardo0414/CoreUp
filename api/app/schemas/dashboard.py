"""Exemplo de resposta do GET /dashboard (06-api §3), usado no Swagger. O JSON é montado em dashboard_service."""

DASHBOARD_EXAMPLE = {
    "today": "2025-01-15",
    "greeting_name": "Tainara",
    "stats": {
        "weekly_workouts": {"completed": 4, "goal": 5, "percent": 80},
        "average_daily_calories": {"value": 2150, "change_percent": 6},
        "monthly_evolution": {"metric": "performance", "change_percent": 2.8},
        "streak": {"days": 18, "change_days": 4},
    },
    "today_workout": {
        "status": "workout",
        "training_plan": "Hipertrofia",
        "workout": {
            "id": 1, "letter": "A", "name": "Peito, Ombro e Tríceps", "description": "…", "level": "intermediate",
            "estimated_minutes": 50, "exercises_count": 7, "image_url": None,
        },
        "active_session_id": None,
    },
    "weekly_activity": [{"date": "2025-01-13", "weekday": 1, "percent": 80}],
    "week_summary": {"percent": 80, "workouts_completed": 4, "workouts_planned": 5, "training_minutes": 200, "calories_consumed": 15050},
    "highlights": {
        "streak_days": 18, "streak_change_days": 4, "performance_change_percent": 2.8,
        "average_daily_calories": 2150, "calories_on_target": True,
    },
}
