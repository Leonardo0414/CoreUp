"""Treinos do usuário (porte do WorkoutController): sempre buscados pela relação do usuário logado (RN-57)."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.errors import NotFound, ValidationFailed
from app.models import Exercise, User, Workout, WorkoutExercise
from app.schemas.workout import WorkoutIn


def list_workouts(db: Session, user: User) -> list[tuple[Workout, int]]:
    """Treinos ordenados pela letra, com a contagem de exercícios (withCount)."""
    count = (
        select(func.count(WorkoutExercise.id))
        .where(WorkoutExercise.workout_id == Workout.id)
        .correlate(Workout)
        .scalar_subquery()
    )
    rows = db.execute(select(Workout, count).where(Workout.user_id == user.id).order_by(Workout.letter))
    return [(w, c) for w, c in rows.all()]


def find_workout(db: Session, user: User, workout_id: int) -> Workout:
    stmt = (
        select(Workout)
        .where(Workout.id == workout_id, Workout.user_id == user.id)
        .options(selectinload(Workout.workout_exercises).selectinload(WorkoutExercise.exercise))
    )
    workout = db.scalar(stmt)
    if workout is None:
        raise NotFound()
    return workout


def _check_db_rules(db: Session, user: User, data: WorkoutIn, workout: Workout | None) -> None:
    """Regras que dependem do banco: letra única por usuário e `exists:exercises,id`."""
    errors: dict[str, list[str]] = {}

    dup = select(Workout.id).where(Workout.user_id == user.id, Workout.letter == data.letter)
    if workout is not None:
        dup = dup.where(Workout.id != workout.id)
    if db.scalar(dup) is not None:
        errors["letter"] = ["Você já tem um treino com esta letra."]

    ids = {item.exercise_id for item in data.exercises}
    existing = set(db.scalars(select(Exercise.id).where(Exercise.id.in_(ids)))) if ids else set()
    for i, item in enumerate(data.exercises):
        if item.exercise_id not in existing:
            errors.setdefault(f"exercises.{i}.exercise_id", []).append("O campo exercício selecionado é inválido.")

    if errors:
        raise ValidationFailed(errors)


def save_workout(db: Session, user: User, data: WorkoutIn, workout: Workout | None = None) -> Workout:
    """Cria ou atualiza o treino; PUT substitui a lista inteira e a ordem do array define `position`. Uma transação."""
    _check_db_rules(db, user, data, workout)
    try:
        if workout is None:
            workout = Workout(user_id=user.id)
            db.add(workout)
        workout.letter = data.letter
        workout.name = data.name
        workout.description = data.description
        workout.level = data.level
        workout.estimated_minutes = data.estimated_minutes

        # Sync simples: apaga e recria (flush antes para não violar unique(workout_id, position)).
        workout.workout_exercises.clear()
        db.flush()
        for index, item in enumerate(data.exercises):
            workout.workout_exercises.append(
                WorkoutExercise(
                    exercise_id=item.exercise_id,
                    position=index + 1,
                    sets=item.sets,
                    reps_min=item.reps_min,
                    reps_max=item.reps_max,
                    rest_seconds=item.rest_seconds,
                )
            )
        db.commit()
    except Exception:
        db.rollback()
        raise
    return find_workout(db, user, workout.id)


def delete_workout(db: Session, user: User, workout_id: int) -> None:
    """workout_sessions.workout_id é ON DELETE SET NULL: o histórico permanece."""
    workout = find_workout(db, user, workout_id)
    db.delete(workout)
    db.commit()
