"""App FastAPI do CoreUp. Swagger em /docs, OpenAPI em /openapi.json."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.errors import register_exception_handlers
from app.routers import (
    auth,
    body_measurements,
    dashboard,
    evolution,
    exercises,
    goals,
    meals,
    muscle_groups,
    nutrition,
    planned_activities,
    planning,
    profile,
    routine_activities,
    search,
    workout_sessions,
    workouts,
)

API_PREFIX = "/api/v1"

app = FastAPI(
    title="CoreUp API",
    version="1.0.0",
    description="API REST do CoreUp (treinos, alimentação, evolução, planejamento e perfil). "
    "Autenticação JWT: faça login em /api/v1/auth/login e use **Authorize** com o token.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url.rstrip("/")],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

register_exception_handlers(app)

# Registro dos routers. Cada módulo em app/routers expõe `router = APIRouter(...)`;
# para adicionar um novo, importe-o acima e inclua-o nesta lista.
ROUTERS = [
    auth.router,                # /auth/*
    exercises.router,           # /exercises
    muscle_groups.router,       # /muscle-groups
    # --- módulos de negócio (preenchidos pelos outros devs) ---
    dashboard.router,           # /dashboard
    search.router,              # /search
    workouts.router,            # /workouts
    workout_sessions.router,    # /workout-sessions (inclui /finish transacional, §16.3)
    meals.router,               # /meals
    nutrition.router,           # /nutrition/*
    evolution.router,           # /evolution/*
    body_measurements.router,   # /body-measurements
    planned_activities.router,  # /planned-activities
    planning.router,            # /planning/*
    routine_activities.router,  # /routine-activities
    profile.router,             # /profile
    goals.router,               # /goals
]

for r in ROUTERS:
    app.include_router(r, prefix=API_PREFIX)


@app.get("/health", include_in_schema=False)
def health():
    return {"status": "ok"}
