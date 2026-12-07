"""Models SQLAlchemy (um módulo por entidade). Importe sempre daqui: `from app.models import User, Exercise`."""

from app.models.body_measurement import BodyMeasurement
from app.models.exercise import EXERCISE_UNITS, Exercise
from app.models.exercise_muscle_group import MUSCLE_ROLES, ExerciseMuscleGroup
from app.models.goal import GOAL_LABELS, GOAL_TYPES, Goal
from app.models.meal import MEAL_TYPES, Meal
from app.models.muscle_group import MuscleGroup
from app.models.planned_activity import ACTIVITY_TYPES, PlannedActivity
from app.models.profile import GENDERS, Profile
from app.models.routine_activity import RoutineActivity
from app.models.user import ROLES, User
from app.models.workout import WORKOUT_LEVELS, Workout
from app.models.workout_exercise import WorkoutExercise
from app.models.workout_session import SESSION_STATUSES, WorkoutSession
from app.models.workout_session_exercise import WorkoutSessionExercise

__all__ = [
    "ACTIVITY_TYPES", "EXERCISE_UNITS", "GENDERS", "GOAL_LABELS", "GOAL_TYPES", "MEAL_TYPES", "MUSCLE_ROLES",
    "ROLES", "SESSION_STATUSES", "WORKOUT_LEVELS",
    "BodyMeasurement", "Exercise", "ExerciseMuscleGroup", "Goal", "Meal", "MuscleGroup", "PlannedActivity",
    "Profile", "RoutineActivity", "User", "Workout", "WorkoutExercise", "WorkoutSession", "WorkoutSessionExercise",
]
