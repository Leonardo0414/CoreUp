"""Treinos (§4): validação do SaveWorkoutRequest e serializadores (WorkoutSummaryResource / WorkoutResource)."""

import re
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.core.errors import ValidationFailed
from app.models import Workout, WorkoutExercise

WORKOUT_EXAMPLE = {
    "letter": "A",
    "name": "Peito, Ombro e Tríceps",
    "description": "Foco no desenvolvimento de peito, ombros e tríceps.",
    "level": "intermediate",
    "estimated_minutes": 50,
    "exercises": [
        {"exercise_id": 1, "sets": 4, "reps_min": 8, "reps_max": 12, "rest_seconds": 90},
        {"exercise_id": 4, "sets": 3, "reps_min": 12, "reps_max": 15, "rest_seconds": 45},
    ],
}

LEVELS = ("beginner", "intermediate", "advanced")


def _int_between(errors: dict, field: str, value: Any, attr: str, low: int, high: int) -> int | None:
    """Regras `required|integer|between` com as mensagens do Laravel pt-BR."""
    if value is None or value == "":
        errors.setdefault(field, []).append(f"O campo {attr} é obrigatório.")
        return None
    if isinstance(value, bool) or not (isinstance(value, int) or (isinstance(value, str) and value.strip().lstrip("-").isdigit())):
        errors.setdefault(field, []).append(f"O campo {attr} deve ser um número inteiro.")
        return None
    value = int(value)
    if not low <= value <= high:
        errors.setdefault(field, []).append(f"O campo {attr} deve estar entre {low} e {high}.")
        return None
    return value


class WorkoutExerciseIn(BaseModel):
    exercise_id: int
    sets: int
    reps_min: int
    reps_max: int
    rest_seconds: int


class WorkoutIn(BaseModel):
    """Body de POST/PUT /workouts. Validação manual para reproduzir as mensagens e chaves `exercises.N.campo` do Laravel."""

    model_config = ConfigDict(json_schema_extra={"examples": [WORKOUT_EXAMPLE]})

    letter: Any = None
    name: Any = None
    description: Any = None
    level: Any = None
    estimated_minutes: Any = None
    exercises: Any = None

    @model_validator(mode="after")
    def _validate(self):
        errors: dict[str, list[str]] = {}

        letter = self.letter.strip().upper() if isinstance(self.letter, str) else self.letter
        if letter is None or letter == "":
            errors["letter"] = ["O campo letra é obrigatório."]
        elif not isinstance(letter, str) or not re.fullmatch(r"[A-Z]", letter):
            errors["letter"] = ["A letra deve ser uma única letra de A a Z."]
        self.letter = letter

        name = self.name.strip() if isinstance(self.name, str) else self.name
        if name is None or name == "":
            errors["name"] = ["O campo nome é obrigatório."]
        elif not isinstance(name, str):
            errors["name"] = ["O campo nome deve ser uma string."]
        elif len(name) > 100:
            errors["name"] = ["O campo nome não pode ser superior a 100 caracteres."]
        self.name = name

        desc = self.description.strip() if isinstance(self.description, str) else self.description
        if desc == "":
            desc = None
        if desc is not None and not isinstance(desc, str):
            errors["description"] = ["O campo descrição deve ser uma string."]
        elif desc is not None and len(desc) > 1000:
            errors["description"] = ["O campo descrição não pode ser superior a 1000 caracteres."]
        self.description = desc

        if self.level is None or self.level == "":
            errors["level"] = ["O campo nível é obrigatório."]
        elif self.level not in LEVELS:
            errors["level"] = ["O campo nível selecionado é inválido."]

        self.estimated_minutes = _int_between(errors, "estimated_minutes", self.estimated_minutes, "duração estimada", 5, 240)

        items = self.exercises
        if items is None or items == [] or items == "":
            errors["exercises"] = ["O campo exercícios é obrigatório."]
        elif not isinstance(items, list):
            errors["exercises"] = ["O campo exercícios deve ser uma matriz."]
        elif len(items) > 20:
            errors["exercises"] = ["O campo exercícios não pode ter mais de 20 itens."]
        else:
            parsed: list[WorkoutExerciseIn] = []
            seen: dict[int, int] = {}
            for i, raw in enumerate(items):
                raw = raw if isinstance(raw, dict) else {}
                p = f"exercises.{i}."
                ex_id = _int_between(errors, p + "exercise_id", raw.get("exercise_id"), "exercício", 1, 2**63 - 1)
                if ex_id is not None:
                    if ex_id in seen:
                        msg = "O mesmo exercício não pode aparecer duas vezes no treino."
                        for idx in (seen[ex_id], i):
                            bucket = errors.setdefault(f"exercises.{idx}.exercise_id", [])
                            if msg not in bucket:
                                bucket.append(msg)
                    else:
                        seen[ex_id] = i
                sets = _int_between(errors, p + "sets", raw.get("sets"), "séries", 1, 10)
                rmin = _int_between(errors, p + "reps_min", raw.get("reps_min"), "repetições mínimas", 1, 100)
                rmax = _int_between(errors, p + "reps_max", raw.get("reps_max"), "repetições máximas", 1, 100)
                if rmin is not None and rmax is not None and rmax < rmin:
                    errors.setdefault(p + "reps_max", []).append("As repetições máximas devem ser maiores ou iguais às mínimas.")
                rest = _int_between(errors, p + "rest_seconds", raw.get("rest_seconds"), "descanso", 0, 600)
                if None not in (ex_id, sets, rmin, rmax, rest):
                    parsed.append(WorkoutExerciseIn(exercise_id=ex_id, sets=sets, reps_min=rmin, reps_max=rmax, rest_seconds=rest))
            self.exercises = parsed

        if errors:
            raise ValidationFailed(errors)
        return self


# ----------------------------------------------------------------- serializers


def workout_summary_out(workout: Workout, exercises_count: int) -> dict:
    """WorkoutSummaryResource (GET /workouts)."""
    return {
        "id": workout.id,
        "letter": workout.letter,
        "name": workout.name,
        "level": workout.level,
        "estimated_minutes": workout.estimated_minutes,
        "exercises_count": exercises_count,
    }


def workout_exercise_out(item: WorkoutExercise) -> dict:
    ex = item.exercise
    return {
        "id": item.id,
        "position": item.position,
        "sets": item.sets,
        "reps_min": item.reps_min,
        "reps_max": item.reps_max,
        "rest_seconds": item.rest_seconds,
        "exercise": {"id": ex.id, "slug": ex.slug, "name": ex.name, "unit": ex.unit, "thumbnail_url": ex.thumbnail_url},
    }


def workout_out(workout: Workout) -> dict:
    """WorkoutResource (detalhe, POST e PUT)."""
    return {
        "id": workout.id,
        "letter": workout.letter,
        "name": workout.name,
        "description": workout.description,
        "level": workout.level,
        "estimated_minutes": workout.estimated_minutes,
        "image_url": workout.image_url,
        "exercises_count": len(workout.workout_exercises),
        "exercises": [workout_exercise_out(i) for i in workout.workout_exercises],
    }
