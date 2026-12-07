from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ValidationFailed
from app.models import Exercise, ExerciseMuscleGroup, MuscleGroup
from app.schemas.exercise import ExerciseIn, MuscleGroupIn
from app.services.slugs import unique_slug

EXERCISE_FIELDS = (
    "name", "description", "unit", "suggested_sets_min", "suggested_sets_max", "suggested_reps_min",
    "suggested_reps_max", "tips", "thumbnail_url", "female_image_url", "male_image_url", "female_video_url",
    "male_video_url", "is_active",
)


def save_exercise(db: Session, data: ExerciseIn, exercise: Exercise | None = None) -> Exercise:
    errors: dict[str, list[str]] = {}
    dup = select(Exercise.id).where(func.lower(Exercise.name) == data.name.lower())
    if exercise:
        dup = dup.where(Exercise.id != exercise.id)
    if db.scalar(dup):
        errors["name"] = ["Já existe um exercício com este nome."]
    ids = [m.id for m in data.muscle_groups]
    found = set(db.scalars(select(MuscleGroup.id).where(MuscleGroup.id.in_(ids))))
    for i, m in enumerate(data.muscle_groups):
        if m.id not in found:
            errors[f"muscle_groups.{i}.id"] = ["O grupo muscular selecionado é inválido."]
    if errors:
        raise ValidationFailed(errors)

    if exercise is None:
        exercise = Exercise()
        db.add(exercise)
    if exercise.slug is None or exercise.name != data.name:
        exercise.slug = unique_slug(db, Exercise, data.name, 80, exclude_id=exercise.id)
    for field in EXERCISE_FIELDS:
        setattr(exercise, field, getattr(data, field))

    exercise.muscle_links.clear()
    db.flush()
    counters = {"primary": 0, "secondary": 0}
    for m in data.muscle_groups:
        counters[m.role] += 1
        exercise.muscle_links.append(ExerciseMuscleGroup(muscle_group_id=m.id, role=m.role, position=counters[m.role]))
    db.commit()
    db.refresh(exercise)
    return exercise


def save_muscle_group(db: Session, data: MuscleGroupIn, mg: MuscleGroup | None = None) -> MuscleGroup:
    dup = select(MuscleGroup.id).where(func.lower(MuscleGroup.name) == data.name.lower())
    if mg:
        dup = dup.where(MuscleGroup.id != mg.id)
    if db.scalar(dup):
        raise ValidationFailed({"name": ["Já existe um grupo muscular com este nome."]})
    if mg is None:
        mg = MuscleGroup()
        db.add(mg)
    if mg.slug is None or mg.name != data.name:
        mg.slug = unique_slug(db, MuscleGroup, data.name, 40, exclude_id=mg.id).replace("-", "_")
    mg.name = data.name
    mg.is_active = data.is_active
    db.commit()
    db.refresh(mg)
    return mg
