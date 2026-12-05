"""Sessões de treino (§6 + §16.3): validação e serializadores (WorkoutSessionResource / WorkoutSessionExerciseResource)."""

from decimal import Decimal, InvalidOperation
from typing import Any

from pydantic import BaseModel, ConfigDict, model_validator

from app.core.errors import ValidationFailed
from app.core.responses import num
from app.core.timeutils import iso_datetime
from app.models import WorkoutSession, WorkoutSessionExercise


class StartSessionIn(BaseModel):
    """Body de POST /workout-sessions: `workout_id` required|integer."""

    model_config = ConfigDict(json_schema_extra={"examples": [{"workout_id": 1}]})

    workout_id: Any = None

    @model_validator(mode="after")
    def _validate(self):
        v = self.workout_id
        if v is None or v == "":
            raise ValidationFailed({"workout_id": ["O campo treino é obrigatório."]})
        if isinstance(v, bool) or not (isinstance(v, int) or (isinstance(v, str) and v.strip().isdigit())):
            raise ValidationFailed({"workout_id": ["O campo treino deve ser um número inteiro."]})
        self.workout_id = int(v)
        return self


class UpdateSessionExerciseIn(BaseModel):
    """Body do PATCH: todos `sometimes`. Só os campos enviados são gravados (`model_fields_set`)."""

    model_config = ConfigDict(json_schema_extra={"examples": [{"completed": True, "load_kg": 40.5}]})

    completed: Any = None
    sets: Any = None
    reps: Any = None
    load_kg: Any = None

    @model_validator(mode="after")
    def _validate(self):
        errors: dict[str, list[str]] = {}
        sent = self.model_fields_set

        if "completed" in sent:
            v = self.completed
            if v in (True, False, 1, 0, "1", "0", "true", "false") and not isinstance(v, float):
                self.completed = v in (True, 1, "1", "true")
            else:
                errors["completed"] = ["O campo concluído deve ser verdadeiro ou falso."]

        for field, attr, high in (("sets", "séries", 10), ("reps", "repetições", 100)):
            if field not in sent:
                continue
            v = getattr(self, field)
            if isinstance(v, bool) or not (isinstance(v, int) or (isinstance(v, str) and v.strip().isdigit())):
                errors[field] = [f"O campo {attr} deve ser um número inteiro."]
            elif not 1 <= int(v) <= high:
                errors[field] = [f"O campo {attr} deve estar entre 1 e {high}."]
            else:
                setattr(self, field, int(v))

        if "load_kg" in sent and self.load_kg not in (None, ""):
            v = self.load_kg
            try:
                if isinstance(v, bool):
                    raise InvalidOperation
                d = Decimal(str(v).strip())
                if not d.is_finite():
                    raise InvalidOperation
            except (InvalidOperation, ValueError):
                errors["load_kg"] = ["O campo carga deve ser um número."]
            else:
                msgs = []
                if not Decimal(0) <= d <= Decimal(500):
                    msgs.append("A carga deve estar entre 0 e 500 kg.")
                if d.as_tuple().exponent < -1 and d != d.quantize(Decimal("0.1")):
                    msgs.append("A carga deve ter no máximo 1 casa decimal.")
                if msgs:
                    errors["load_kg"] = msgs
                else:
                    self.load_kg = d.quantize(Decimal("0.1"))
        elif "load_kg" in sent:
            self.load_kg = None

        if errors:
            raise ValidationFailed(errors)
        return self

    def changes(self) -> dict[str, Any]:
        return {f: getattr(self, f) for f in ("completed", "sets", "reps", "load_kg") if f in self.model_fields_set}


# ----------------------------------------------------------------- serializers


def session_exercise_out(item: WorkoutSessionExercise) -> dict:
    ex = item.exercise
    return {
        "id": item.id,
        "position": item.position,
        "exercise": {"id": ex.id, "name": ex.name, "unit": ex.unit},
        "completed": item.completed,
        "sets": item.sets,
        "reps": item.reps,
        "load_kg": None if item.load_kg is None else float(item.load_kg),
    }


def session_out(session: WorkoutSession, with_exercises: bool = True) -> dict:
    data = {
        "id": session.id,
        "workout_id": session.workout_id,
        "workout_name": session.workout_name,
        "status": session.status,
        "started_at": iso_datetime(session.started_at),
        "finished_at": iso_datetime(session.finished_at),
        "duration_minutes": session.duration_minutes,
        "total_volume_kg": num(session.total_volume_kg if session.total_volume_kg is not None else Decimal(0)),
    }
    if with_exercises:
        data["exercises"] = [session_exercise_out(i) for i in session.workout_session_exercises]
    return data


def session_list_out(session: WorkoutSession) -> dict:
    """Histórico: o Laravel não carrega os exercícios na listagem (`whenLoaded`)."""
    return session_out(session, with_exercises=False)
