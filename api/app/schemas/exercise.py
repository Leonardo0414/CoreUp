from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models import Exercise, MuscleGroup, WorkoutExercise
from app.schemas.common import check_url, required


URL_LABELS = {
    "thumbnail_url": "miniatura",
    "female_image_url": "imagem feminina",
    "male_image_url": "imagem masculina",
    "female_video_url": "vídeo feminino",
    "male_video_url": "vídeo masculino",
}


class MuscleGroupLinkIn(BaseModel):
    id: int
    role: Literal["primary", "secondary"] = "primary"


EXERCISE_EXAMPLE = {
    "name": "Supino reto",
    "description": "Exercício para o desenvolvimento da força e da massa do peitoral.",
    "unit": "reps",
    "suggested_sets_min": 3,
    "suggested_sets_max": 4,
    "suggested_reps_min": 8,
    "suggested_reps_max": 12,
    "tips": ["Mantenha as escápulas retraídas.", "Desça a barra de forma controlada."],
    "thumbnail_url": None,
    "female_image_url": "/images/exercises/supino-reto-female.png",
    "male_image_url": "/images/exercises/supino-reto-male.png",
    "female_video_url": None,
    "male_video_url": "https://www.youtube.com/watch?v=EXEMPLO",
    "muscle_groups": [{"id": 1, "role": "primary"}, {"id": 3, "role": "secondary"}],
    "is_active": True,
}


class ExerciseIn(BaseModel):
    """Body de POST/PUT /exercises (admin, §16.2)."""

    model_config = ConfigDict(json_schema_extra={"examples": [EXERCISE_EXAMPLE]})

    name: str | None = Field(default=None, validate_default=True)
    description: str | None = None
    unit: Literal["reps", "seconds"] = "reps"
    suggested_sets_min: int = Field(default=3, gt=0, le=32767)
    suggested_sets_max: int = Field(default=4, gt=0, le=32767)
    suggested_reps_min: int = Field(default=8, gt=0, le=32767)
    suggested_reps_max: int = Field(default=12, gt=0, le=32767)
    tips: list[str] = Field(default_factory=list)
    thumbnail_url: str | None = None
    female_image_url: str | None = None
    male_image_url: str | None = None
    female_video_url: str | None = None
    male_video_url: str | None = None
    muscle_groups: list[MuscleGroupLinkIn] | None = Field(default=None, validate_default=True)
    is_active: bool = True

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        v = required(v, "O campo nome é obrigatório.").strip()
        if not 3 <= len(v) <= 100:
            raise ValueError("O campo nome deve conter entre 3 e 100 caracteres.")
        return v

    @field_validator("tips")
    @classmethod
    def _tips(cls, v):
        return [t.strip() for t in v if t and t.strip()]

    @field_validator("thumbnail_url", "female_image_url", "male_image_url", "female_video_url", "male_video_url")
    @classmethod
    def _urls(cls, v, info):
        return check_url(v, URL_LABELS[info.field_name])

    @field_validator("muscle_groups")
    @classmethod
    def _muscles(cls, v):
        v = required(v, "Informe ao menos um grupo muscular.")
        if not any(m.role == "primary" for m in v):
            raise ValueError("Informe ao menos um grupo muscular principal.")
        if len({m.id for m in v}) != len(v):
            raise ValueError("O campo grupos musculares contém um valor duplicado.")
        return v

    @model_validator(mode="after")
    def _ranges(self):
        from app.core.errors import ValidationFailed

        errors = {}
        if self.suggested_sets_min > self.suggested_sets_max:
            errors["suggested_sets_min"] = ["O mínimo de séries deve ser menor ou igual ao máximo."]
        if self.suggested_reps_min > self.suggested_reps_max:
            errors["suggested_reps_min"] = ["O mínimo de repetições deve ser menor ou igual ao máximo."]
        if errors:
            raise ValidationFailed(errors)
        return self


class MuscleGroupIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [{"name": "Antebraço", "is_active": True}]})

    name: str | None = Field(default=None, validate_default=True)
    is_active: bool = True

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        v = required(v, "O campo nome é obrigatório.").strip()
        if not 2 <= len(v) <= 60:
            raise ValueError("O campo nome deve conter entre 2 e 60 caracteres.")
        return v


# ----------------------------------------------------------------- serializers


def muscle_link_out(link) -> dict:
    mg = link.muscle_group
    return {"id": mg.id, "slug": mg.slug, "name": mg.name, "role": link.role}


def muscle_group_out(mg: MuscleGroup, exercises_count: int | None = None) -> dict:
    data = {"id": mg.id, "slug": mg.slug, "name": mg.name, "is_active": mg.is_active}
    if exercises_count is not None:
        data["exercises_count"] = exercises_count
    return data


def exercise_out(ex: Exercise) -> dict:
    """Item da lista: tudo que o formulário admin precisa."""
    return {
        "id": ex.id,
        "slug": ex.slug,
        "name": ex.name,
        "description": ex.description,
        "unit": ex.unit,
        "suggested_sets_min": ex.suggested_sets_min,
        "suggested_sets_max": ex.suggested_sets_max,
        "suggested_reps_min": ex.suggested_reps_min,
        "suggested_reps_max": ex.suggested_reps_max,
        "tips": ex.tips or [],
        "thumbnail_url": ex.thumbnail_url,
        "female_image_url": ex.female_image_url,
        "male_image_url": ex.male_image_url,
        "female_video_url": ex.female_video_url,
        "male_video_url": ex.male_video_url,
        "is_active": ex.is_active,
        "muscle_groups": [muscle_link_out(link) for link in ex.muscle_links],
    }


def exercise_detail_out(ex: Exercise, gender: str | None, prescription: WorkoutExercise | None) -> dict:
    """ExerciseDetailResource + campos crus (admin)."""
    data = exercise_out(ex)
    data["media"] = {
        "female": {"image_url": ex.female_image_url, "video_url": ex.female_video_url},
        "male": {"image_url": ex.male_image_url, "video_url": ex.male_video_url},
    }
    # RN-37 / D-05: male -> masculina; female e not_informed -> feminina.
    data["default_version"] = "male" if gender == "male" else "female"
    data["prescription"] = (
        {
            "workout_id": prescription.workout_id,
            "sets": prescription.sets,
            "reps_min": prescription.reps_min,
            "reps_max": prescription.reps_max,
            "rest_seconds": prescription.rest_seconds,
        }
        if prescription
        else None
    )
    return data
