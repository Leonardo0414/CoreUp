"""Seed idempotente: `python -m app.seed`.

Porta CatalogSeeder.php e DemoSeeder.php (mesmos dados, datas relativas a hoje) e cria o admin.
Se o admin já existe, não faz nada.
"""

from datetime import date, datetime, time, timedelta
from decimal import ROUND_HALF_UP, Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.core.timeutils import today
from app.models import (
    BodyMeasurement, Exercise, ExerciseMuscleGroup, Goal, Meal, MuscleGroup, PlannedActivity, Profile,
    RoutineActivity, User, Workout, WorkoutExercise, WorkoutSession, WorkoutSessionExercise,
)

ADMIN_EMAIL = "admin@coreup.com"
DEMO_EMAIL = "tainara.klaus@coreup.com"

# ------------------------------------------------------------------ CatalogSeeder

MUSCLE_GROUPS = {
    "chest": "Peitoral", "shoulders": "Ombro", "triceps": "Tríceps", "back": "Costas", "biceps": "Bíceps",
    "glutes": "Glúteos", "quadriceps": "Quadríceps", "hamstrings": "Posterior", "calves": "Panturrilha",
    "abs": "Abdômen", "lower_back": "Lombar",
}

# slug => (name, primary, secondaries, extra attributes)
EXERCISES = {
    "supino-reto": ("Supino reto", "chest", ["triceps", "shoulders"], {
        "description": "Exercício para o desenvolvimento da força e da massa do peitoral, com atuação do tríceps e dos ombros como músculos secundários.",
        "tips": [
            "Mantenha as escápulas (omoplatas) retraídas e apoiadas no banco durante todo o movimento.",
            "Segure a barra com as mãos um pouco mais afastadas que a largura dos ombros.",
            "Desça a barra de forma controlada até a altura do meio do peito.",
            "Empurre a barra de volta ao topo, estendendo os braços sem travar os cotovelos.",
            "Mantenha o core firme e os pés bem apoiados no chão.",
        ],
        "female_image_url": "/images/exercises/supino-reto-female.png",
        "male_image_url": "/images/exercises/supino-reto-male.png",
    }),
    "supino-inclinado": ("Supino inclinado", "chest", ["shoulders", "triceps"], {}),
    "desenvolvimento-militar": ("Desenvolvimento militar", "shoulders", ["triceps"], {}),
    "elevacao-lateral": ("Elevação lateral", "shoulders", [], {}),
    "crucifixo-com-halteres": ("Crucifixo com halteres", "chest", ["shoulders"], {}),
    "triceps-na-polia": ("Tríceps na polia", "triceps", [], {}),
    "triceps-frances": ("Tríceps francês", "triceps", [], {}),
    "puxada-frontal": ("Puxada frontal", "back", ["biceps"], {}),
    "remada-curvada": ("Remada curvada", "back", ["biceps", "lower_back"], {}),
    "remada-unilateral": ("Remada unilateral", "back", ["biceps"], {}),
    "pulldown-com-bracos-estendidos": ("Pulldown com braços estendidos", "back", [], {}),
    "rosca-direta": ("Rosca direta", "biceps", [], {}),
    "rosca-martelo": ("Rosca martelo", "biceps", [], {}),
    "agachamento": ("Agachamento", "glutes", ["quadriceps", "hamstrings"], {
        "description": "Exercício composto para membros inferiores, com foco nos glúteos e atuação de quadríceps e posteriores de coxa como músculos secundários.",
        "tips": [
            "Mantenha a coluna neutra e o tronco levemente inclinado à frente.",
            "Apoie bem os pés no chão, na largura dos ombros.",
            "Desça controlando o movimento, até os quadris ficarem na altura do joelho (ou um pouco abaixo, se confortável).",
            "Suba contraindo os glúteos, sem travar os joelhos.",
        ],
        "female_image_url": "/images/exercises/agachamento-female.png",
    }),
    "leg-press": ("Leg press", "quadriceps", ["glutes"], {}),
    "elevacao-pelvica": ("Elevação pélvica", "glutes", ["hamstrings"], {}),
    "stiff": ("Stiff", "hamstrings", ["glutes", "lower_back"], {}),
    "cadeira-extensora": ("Cadeira extensora", "quadriceps", [], {}),
    "mesa-flexora": ("Mesa flexora", "hamstrings", [], {}),
    "cadeira-abdutora": ("Cadeira abdutora", "glutes", [], {}),
    "panturrilha-em-pe": ("Panturrilha em pé", "calves", [], {}),
    "prancha": ("Prancha", "abs", ["lower_back"], {"unit": "seconds", "suggested_reps_min": 30, "suggested_reps_max": 45}),
    "abdominal-crunch": ("Abdominal crunch", "abs", [], {}),
    "prancha-lateral": ("Prancha lateral", "abs", [], {"unit": "seconds", "suggested_reps_min": 20, "suggested_reps_max": 30}),
    "perdigueiro": ("Perdigueiro (bird dog)", "lower_back", ["abs", "glutes"], {}),
    "mobilidade-de-quadril": ("Mobilidade de quadril", "glutes", ["hamstrings"], {}),
}

# ------------------------------------------------------------------ DemoSeeder

REFERENCE_DATE = date(2025, 1, 15)

WORKOUTS = {
    "A": ("Peito, Ombro e Tríceps", 50, "Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores.", [
        ("supino-reto", 4, 8, 12, 90), ("supino-inclinado", 4, 8, 12, 90), ("desenvolvimento-militar", 3, 8, 12, 60),
        ("elevacao-lateral", 3, 12, 15, 45), ("crucifixo-com-halteres", 3, 10, 12, 60), ("triceps-na-polia", 3, 10, 12, 60),
        ("triceps-frances", 3, 10, 12, 60),
    ]),
    "B": ("Costas e Bíceps", 45, None, [
        ("puxada-frontal", 4, 8, 12, 90), ("remada-curvada", 4, 8, 12, 90), ("remada-unilateral", 3, 10, 12, 60),
        ("pulldown-com-bracos-estendidos", 3, 12, 15, 45), ("rosca-direta", 3, 10, 12, 60), ("rosca-martelo", 3, 10, 12, 60),
    ]),
    "C": ("Pernas e Glúteos", 60, None, [
        ("agachamento", 4, 8, 12, 90), ("leg-press", 4, 10, 12, 90), ("elevacao-pelvica", 4, 10, 12, 60),
        ("stiff", 3, 10, 12, 60), ("cadeira-extensora", 3, 12, 15, 45), ("mesa-flexora", 3, 12, 15, 45),
        ("cadeira-abdutora", 3, 15, 20, 45), ("panturrilha-em-pe", 3, 15, 20, 45),
    ]),
    "D": ("Core e Mobilidade", 30, None, [
        ("prancha", 3, 30, 45, 45), ("abdominal-crunch", 3, 15, 20, 45), ("prancha-lateral", 3, 20, 30, 45),
        ("perdigueiro", 3, 10, 12, 30), ("mobilidade-de-quadril", 2, 8, 10, 30),
    ]),
}

MEASUREMENTS = [
    ("2024-10-10", "73.0", "78.0", "29.5", "60.0"),
    ("2024-11-10", "71.8", "75.5", "29.8", "58.5"),
    ("2024-12-10", "70.6", "74.0", "30.0", "57.5"),
    ("2025-01-10", "69.5", "73.0", "30.5", "56.5"),
    ("2025-01-15", "68.4", "72.0", "31.0", "56.0"),
]

CALENDAR = {
    1: "A", 2: "cardio", 3: "B", 4: "rest", 5: "A", 6: "B", 7: "cardio",
    8: "A", 9: "rest", 10: "B", 11: "cardio", 12: "rest", 13: "A", 14: "cardio",
    15: "B", 16: "A", 17: "rest", 18: "cardio", 19: "B", 20: "A", 21: "rest",
    22: "B", 23: "cardio", 24: "A", 25: "B", 26: "rest", 27: "cardio", 28: "A",
    29: "B", 30: "cardio", 31: "A",
}

ROUTINE = {1: "A", 2: "cardio", 3: "B", 4: "A", 5: "rest", 6: "cardio", 7: "B"}

MEALS = [
    ("breakfast", "07:30", 450, 20, 70, 10),
    ("lunch", "12:30", 750, 50, 90, 21),
    ("afternoon_snack", "16:30", 300, 20, 35, 8),
    ("dinner", "20:00", 650, 45, 75, 21),
]

CARDIO_MINUTES = 30


def round_half_up(value: Decimal, places: int) -> Decimal:
    """round() do PHP (meio para longe do zero); o round() do Python é bancário."""
    return value.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)


def months_between(start: date, end: date) -> int:
    return (end.year - start.year) * 12 + (end.month - start.month)


class DemoSeeder:
    def __init__(self, db: Session):
        self.db = db
        self.today = today()
        self.offset = timedelta(days=(self.today - REFERENCE_DATE).days)
        self.workouts: dict[str, Workout] = {}

    def shift(self, d: date) -> date:
        return d + self.offset

    def is_future(self, d: date) -> bool:
        return self.shift(d) > self.today

    def run(self) -> None:
        user = User(name="Tainara Klaus", email=DEMO_EMAIL, password=hash_password(settings.seed_user_password), role="user")
        user.profile = Profile(
            gender="female", birth_date=date(1994, 3, 14), location="Florianópolis, SC – Brasil",
            height_m=Decimal("1.68"), training_plan="Hipertrofia", is_premium=True,
            daily_calorie_goal=2700, weekly_workout_goal=5,
        )
        self.db.add(user)
        self.db.flush()
        self.user = user
        self.seed_goals()
        self.seed_measurements()
        self.seed_workouts()
        self.seed_planning()
        self.seed_routine()
        self.seed_sessions()
        self.seed_meals()

    def seed_goals(self) -> None:
        self.db.add_all([
            Goal(user_id=self.user.id, title="Ganhar massa muscular", type="gain_muscle", is_primary=True, is_continuous=True),
            Goal(user_id=self.user.id, title="Reduzir 4 kg de gordura", type="lose_fat", is_continuous=False,
                 due_date=self.shift(date(2025, 4, 30)), target_value=Decimal("4.0")),
            Goal(user_id=self.user.id, title="Melhorar o condicionamento físico", type="improve_conditioning", is_continuous=True),
        ])

    def seed_measurements(self) -> None:
        for d, weight, waist, arm, thigh in MEASUREMENTS:
            day = date.fromisoformat(d)
            if self.is_future(day):
                continue
            self.db.add(BodyMeasurement(
                user_id=self.user.id, measured_at=self.shift(day), weight_kg=Decimal(weight),
                waist_cm=Decimal(waist), arm_cm=Decimal(arm), thigh_cm=Decimal(thigh),
            ))

    def seed_workouts(self) -> None:
        exercise_ids = dict(self.db.execute(select(Exercise.slug, Exercise.id)).all())
        for letter, (name, minutes, description, exercises) in WORKOUTS.items():
            workout = Workout(user_id=self.user.id, letter=letter, name=name, description=description,
                              level="intermediate", estimated_minutes=minutes)
            for index, (slug, sets, reps_min, reps_max, rest) in enumerate(exercises):
                workout.workout_exercises.append(WorkoutExercise(
                    exercise_id=exercise_ids[slug], position=index + 1, sets=sets,
                    reps_min=reps_min, reps_max=reps_max, rest_seconds=rest,
                ))
            self.db.add(workout)
            self.db.flush()
            self.workouts[letter] = workout

    def activity_attributes(self, activity: str) -> dict:
        if activity == "cardio":
            return {"type": "cardio", "duration_minutes": CARDIO_MINUTES}
        if activity == "rest":
            return {"type": "rest"}
        return {"type": "workout", "workout_id": self.workouts[activity].id}

    def seed_planning(self) -> None:
        for day, activity in CALENDAR.items():
            d = REFERENCE_DATE.replace(day=day)
            completed = (
                datetime.combine(self.shift(d), time(19, 0)) if d < REFERENCE_DATE and not self.is_future(d) else None
            )
            self.db.add(PlannedActivity(user_id=self.user.id, date=self.shift(d), type="diet"))
            self.db.add(PlannedActivity(
                user_id=self.user.id, date=self.shift(d), **self.activity_attributes(activity),
                completed_at=completed if activity in ("cardio", "rest") else None,
            ))

    def seed_routine(self) -> None:
        for weekday, activity in ROUTINE.items():
            self.db.add(RoutineActivity(user_id=self.user.id, weekday=weekday, type="diet"))
            self.db.add(RoutineActivity(user_id=self.user.id, weekday=weekday, **self.activity_attributes(activity)))

    def seed_sessions(self) -> None:
        sessions: list[tuple[date, str]] = []
        letter = "A"
        d = date(2024, 10, 1)
        while d <= date(2024, 12, 31):
            if d.isoweekday() in (1, 3, 5) and d != date(2024, 12, 27):
                sessions.append((d, letter))
                letter = "B" if letter == "A" else "A"
            d += timedelta(days=1)
        for day, activity in CALENDAR.items():
            if day < 15 and activity in ("A", "B"):
                sessions.append((date(2025, 1, day), activity))
        for d, letter in sessions:
            if not self.is_future(d):
                self.create_session(d, self.workouts[letter])

    def create_session(self, d: date, workout: Workout) -> None:
        started_at = datetime.combine(self.shift(d), time(18, 0))
        first_load = Decimal("20.0") + Decimal("2.5") * months_between(date(2024, 10, 1), d.replace(day=1))
        session = WorkoutSession(
            user_id=self.user.id, workout_id=workout.id, workout_name=f"Treino {workout.letter} — {workout.name}",
            status="completed", started_at=started_at,
            finished_at=started_at + timedelta(minutes=workout.estimated_minutes),
            duration_minutes=workout.estimated_minutes,
        )
        volume = Decimal("0")
        for p in workout.workout_exercises:
            load = first_load if p.position == 1 else max(Decimal("4.0"), round_half_up(first_load * Decimal("0.5"), 1))
            volume += p.sets * p.reps_max * load
            session.workout_session_exercises.append(WorkoutSessionExercise(
                exercise_id=p.exercise_id, position=p.position, completed=True, sets=p.sets, reps=p.reps_max, load_kg=load,
            ))
        session.total_volume_kg = volume
        self.db.add(session)

    def seed_meals(self) -> None:
        totals: dict[date, int | None] = {}
        d = date(2024, 12, 13)
        while d <= REFERENCE_DATE:
            if d <= date(2024, 12, 26):
                totals[d] = 2000
            elif d <= date(2024, 12, 28):
                totals[d] = None
            elif d <= date(2025, 1, 12):
                totals[d] = 2028
            elif d == date(2025, 1, 13):
                totals[d] = 2248
            elif d == date(2025, 1, 14):
                totals[d] = 2052
            else:
                totals[d] = 2150
            d += timedelta(days=1)

        base_total = sum(m[2] for m in MEALS)
        for d, total in totals.items():
            if not total or self.is_future(d):
                continue
            factor = Decimal(total) / Decimal(base_total)
            remaining = total
            for index, (type_, at, calories, protein, carbs, fat) in enumerate(MEALS):
                meal_calories = remaining if index == len(MEALS) - 1 else int(round_half_up(calories * factor, 0))
                remaining -= meal_calories
                self.db.add(Meal(
                    user_id=self.user.id, type=type_, eaten_on=self.shift(d), eaten_at=time.fromisoformat(at),
                    calories=meal_calories, protein_g=round_half_up(protein * factor, 1),
                    carbs_g=round_half_up(carbs * factor, 1), fat_g=round_half_up(fat * factor, 1),
                ))


def seed_catalog(db: Session) -> None:
    if db.scalar(select(MuscleGroup.id).limit(1)):
        return
    muscle_ids: dict[str, int] = {}
    for slug, name in MUSCLE_GROUPS.items():
        mg = MuscleGroup(slug=slug, name=name)
        db.add(mg)
        db.flush()
        muscle_ids[slug] = mg.id
    for slug, (name, primary, secondaries, attributes) in EXERCISES.items():
        ex = Exercise(slug=slug, name=name, **attributes)
        ex.muscle_links.append(ExerciseMuscleGroup(muscle_group_id=muscle_ids[primary], role="primary", position=1))
        for i, secondary in enumerate(secondaries):
            ex.muscle_links.append(ExerciseMuscleGroup(muscle_group_id=muscle_ids[secondary], role="secondary", position=i + 1))
        db.add(ex)
    db.flush()


def run() -> None:
    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.email == ADMIN_EMAIL)):
            print("Seed: admin já existe, nada a fazer.")
            return
        seed_catalog(db)
        if not db.scalar(select(User.id).where(User.email == DEMO_EMAIL)):
            DemoSeeder(db).run()
        admin = User(name="Administrador CoreUp", email=ADMIN_EMAIL,
                     password=hash_password(settings.seed_admin_password), role="admin")
        admin.profile = Profile()
        db.add(admin)
        db.commit()
        print("Seed: catálogo, usuária demo e admin criados.")


if __name__ == "__main__":
    run()
