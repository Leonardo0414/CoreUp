"""Esquema inicial: porte fiel das migrations Laravel + mudanças da §16 (AV5).

§16: users.role (CHECK), exercises.is_active, muscle_groups.is_active, UNIQUE muscle_groups.name,
índices exercises.name e exercise_muscle_group.muscle_group_id. DDL congelado (não depende dos models).

Revision ID: 0001_initial
Revises:
Create Date: 2026-12-05
"""

from alembic import op

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None

DDL = """
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE TABLE exercises (
    id BIGSERIAL NOT NULL, 
    slug VARCHAR(80) NOT NULL, 
    name VARCHAR(100) NOT NULL, 
    description TEXT, 
    unit VARCHAR(10) DEFAULT 'reps' NOT NULL, 
    suggested_sets_min SMALLINT DEFAULT '3' NOT NULL, 
    suggested_sets_max SMALLINT DEFAULT '4' NOT NULL, 
    suggested_reps_min SMALLINT DEFAULT '8' NOT NULL, 
    suggested_reps_max SMALLINT DEFAULT '12' NOT NULL, 
    tips JSONB DEFAULT '[]'::jsonb NOT NULL, 
    thumbnail_url VARCHAR(500), 
    female_image_url VARCHAR(500), 
    male_image_url VARCHAR(500), 
    female_video_url VARCHAR(500), 
    male_video_url VARCHAR(500), 
    is_active BOOLEAN DEFAULT 'true' NOT NULL, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT exercises_pkey PRIMARY KEY (id), 
    CONSTRAINT exercises_unit_check CHECK (unit IN ('reps', 'seconds')), 
    CONSTRAINT exercises_suggested_sets_check CHECK (suggested_sets_min <= suggested_sets_max), 
    CONSTRAINT exercises_suggested_reps_check CHECK (suggested_reps_min <= suggested_reps_max), 
    CONSTRAINT exercises_slug_unique UNIQUE (slug)
);
CREATE INDEX exercises_name_index ON exercises (name);
CREATE TABLE muscle_groups (
    id BIGSERIAL NOT NULL, 
    slug VARCHAR(40) NOT NULL, 
    name VARCHAR(60) NOT NULL, 
    is_active BOOLEAN DEFAULT 'true' NOT NULL, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT muscle_groups_pkey PRIMARY KEY (id), 
    CONSTRAINT muscle_groups_slug_unique UNIQUE (slug), 
    CONSTRAINT muscle_groups_name_unique UNIQUE (name)
);
CREATE TABLE users (
    id BIGSERIAL NOT NULL, 
    name VARCHAR(100) NOT NULL, 
    email VARCHAR(255) NOT NULL, 
    email_verified_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    password VARCHAR(255) NOT NULL, 
    remember_token VARCHAR(100), 
    role VARCHAR(10) DEFAULT 'user' NOT NULL, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT users_pkey PRIMARY KEY (id), 
    CONSTRAINT users_role_check CHECK (role IN ('user', 'admin')), 
    CONSTRAINT users_email_unique UNIQUE (email)
);
CREATE TABLE body_measurements (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    measured_at DATE NOT NULL, 
    weight_kg NUMERIC(4, 1) NOT NULL, 
    waist_cm NUMERIC(4, 1), 
    arm_cm NUMERIC(4, 1), 
    thigh_cm NUMERIC(4, 1), 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT body_measurements_pkey PRIMARY KEY (id), 
    CONSTRAINT body_measurements_user_id_measured_at_unique UNIQUE (user_id, measured_at), 
    CONSTRAINT body_measurements_weight_kg_check CHECK (weight_kg BETWEEN 30.0 AND 300.0), 
    CONSTRAINT body_measurements_waist_cm_check CHECK (waist_cm BETWEEN 40 AND 200), 
    CONSTRAINT body_measurements_arm_cm_check CHECK (arm_cm BETWEEN 15 AND 70), 
    CONSTRAINT body_measurements_thigh_cm_check CHECK (thigh_cm BETWEEN 25 AND 100), 
    CONSTRAINT body_measurements_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE TABLE exercise_muscle_group (
    exercise_id BIGINT NOT NULL, 
    muscle_group_id BIGINT NOT NULL, 
    role VARCHAR(10) DEFAULT 'primary' NOT NULL, 
    position SMALLINT DEFAULT '1' NOT NULL, 
    CONSTRAINT exercise_muscle_group_pkey PRIMARY KEY (exercise_id, muscle_group_id), 
    CONSTRAINT exercise_muscle_group_role_check CHECK (role IN ('primary', 'secondary')), 
    CONSTRAINT exercise_muscle_group_exercise_id_foreign FOREIGN KEY(exercise_id) REFERENCES exercises (id) ON DELETE CASCADE, 
    CONSTRAINT exercise_muscle_group_muscle_group_id_foreign FOREIGN KEY(muscle_group_id) REFERENCES muscle_groups (id) ON DELETE RESTRICT
);
CREATE INDEX exercise_muscle_group_muscle_group_id_index ON exercise_muscle_group (muscle_group_id);
CREATE TABLE goals (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    title VARCHAR(100) NOT NULL, 
    type VARCHAR(30) DEFAULT 'custom' NOT NULL, 
    target_value NUMERIC(6, 1), 
    is_primary BOOLEAN DEFAULT 'false' NOT NULL, 
    is_continuous BOOLEAN DEFAULT 'false' NOT NULL, 
    due_date DATE, 
    achieved_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT goals_pkey PRIMARY KEY (id), 
    CONSTRAINT goals_type_check CHECK (type IN ('gain_muscle', 'lose_weight', 'lose_fat', 'improve_conditioning', 'maintain_health', 'custom')), 
    CONSTRAINT goals_due_date_check CHECK ((is_continuous AND due_date IS NULL) OR (NOT is_continuous AND due_date IS NOT NULL)), 
    CONSTRAINT goals_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX goals_user_id_primary_unique ON goals (user_id) WHERE is_primary;
CREATE TABLE meals (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    type VARCHAR(20) NOT NULL, 
    eaten_on DATE NOT NULL, 
    eaten_at TIME(0) WITHOUT TIME ZONE NOT NULL, 
    description VARCHAR(255), 
    calories SMALLINT NOT NULL, 
    protein_g NUMERIC(5, 1) DEFAULT '0' NOT NULL, 
    carbs_g NUMERIC(5, 1) DEFAULT '0' NOT NULL, 
    fat_g NUMERIC(5, 1) DEFAULT '0' NOT NULL, 
    image_url VARCHAR(500), 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT meals_pkey PRIMARY KEY (id), 
    CONSTRAINT meals_type_check CHECK (type IN ('breakfast', 'morning_snack', 'lunch', 'afternoon_snack', 'dinner', 'supper')), 
    CONSTRAINT meals_calories_check CHECK (calories BETWEEN 1 AND 5000), 
    CONSTRAINT meals_macros_check CHECK (protein_g BETWEEN 0 AND 1000 AND carbs_g BETWEEN 0 AND 1000 AND fat_g BETWEEN 0 AND 1000), 
    CONSTRAINT meals_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE INDEX meals_user_id_eaten_on_index ON meals (user_id, eaten_on);
CREATE TABLE profiles (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    gender VARCHAR(20) DEFAULT 'not_informed' NOT NULL, 
    birth_date DATE, 
    location VARCHAR(150), 
    height_m NUMERIC(3, 2), 
    training_plan VARCHAR(60), 
    is_premium BOOLEAN DEFAULT 'false' NOT NULL, 
    daily_calorie_goal SMALLINT DEFAULT '2000' NOT NULL, 
    weekly_workout_goal SMALLINT DEFAULT '5' NOT NULL, 
    avatar_url VARCHAR(500), 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT profiles_pkey PRIMARY KEY (id), 
    CONSTRAINT profiles_gender_check CHECK (gender IN ('female', 'male', 'not_informed')), 
    CONSTRAINT profiles_height_m_check CHECK (height_m BETWEEN 1.00 AND 2.50), 
    CONSTRAINT profiles_daily_calorie_goal_check CHECK (daily_calorie_goal BETWEEN 1000 AND 6000), 
    CONSTRAINT profiles_weekly_workout_goal_check CHECK (weekly_workout_goal BETWEEN 1 AND 14), 
    CONSTRAINT profiles_user_id_unique UNIQUE (user_id), 
    CONSTRAINT profiles_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE TABLE workouts (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    letter CHAR(1) NOT NULL, 
    name VARCHAR(100) NOT NULL, 
    description TEXT, 
    level VARCHAR(15) DEFAULT 'intermediate' NOT NULL, 
    estimated_minutes SMALLINT NOT NULL, 
    image_url VARCHAR(500), 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT workouts_pkey PRIMARY KEY (id), 
    CONSTRAINT workouts_user_id_letter_unique UNIQUE (user_id, letter), 
    CONSTRAINT workouts_letter_check CHECK (letter ~ '^[A-Z]$'), 
    CONSTRAINT workouts_level_check CHECK (level IN ('beginner', 'intermediate', 'advanced')), 
    CONSTRAINT workouts_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE TABLE planned_activities (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    date DATE NOT NULL, 
    type VARCHAR(10) NOT NULL, 
    workout_id BIGINT, 
    duration_minutes SMALLINT, 
    completed_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT planned_activities_pkey PRIMARY KEY (id), 
    CONSTRAINT planned_activities_user_id_date_type_unique UNIQUE (user_id, date, type), 
    CONSTRAINT planned_activities_type_check CHECK (type IN ('workout', 'cardio', 'diet', 'rest')), 
    CONSTRAINT planned_activities_workout_id_check CHECK ((type = 'workout') = (workout_id IS NOT NULL)), 
    CONSTRAINT planned_activities_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT planned_activities_workout_id_foreign FOREIGN KEY(workout_id) REFERENCES workouts (id) ON DELETE CASCADE
);
CREATE TABLE routine_activities (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    weekday SMALLINT NOT NULL, 
    type VARCHAR(10) NOT NULL, 
    workout_id BIGINT, 
    duration_minutes SMALLINT, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT routine_activities_pkey PRIMARY KEY (id), 
    CONSTRAINT routine_activities_user_id_weekday_type_unique UNIQUE (user_id, weekday, type), 
    CONSTRAINT routine_activities_weekday_check CHECK (weekday BETWEEN 1 AND 7), 
    CONSTRAINT routine_activities_type_check CHECK (type IN ('workout', 'cardio', 'diet', 'rest')), 
    CONSTRAINT routine_activities_workout_id_check CHECK ((type = 'workout') = (workout_id IS NOT NULL)), 
    CONSTRAINT routine_activities_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT routine_activities_workout_id_foreign FOREIGN KEY(workout_id) REFERENCES workouts (id) ON DELETE CASCADE
);
CREATE TABLE workout_exercises (
    id BIGSERIAL NOT NULL, 
    workout_id BIGINT NOT NULL, 
    exercise_id BIGINT NOT NULL, 
    position SMALLINT NOT NULL, 
    sets SMALLINT NOT NULL, 
    reps_min SMALLINT NOT NULL, 
    reps_max SMALLINT NOT NULL, 
    rest_seconds SMALLINT DEFAULT '60' NOT NULL, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT workout_exercises_pkey PRIMARY KEY (id), 
    CONSTRAINT workout_exercises_workout_id_position_unique UNIQUE (workout_id, position), 
    CONSTRAINT workout_exercises_workout_id_exercise_id_unique UNIQUE (workout_id, exercise_id), 
    CONSTRAINT workout_exercises_sets_check CHECK (sets BETWEEN 1 AND 10), 
    CONSTRAINT workout_exercises_reps_check CHECK (reps_min <= reps_max), 
    CONSTRAINT workout_exercises_rest_seconds_check CHECK (rest_seconds BETWEEN 0 AND 600), 
    CONSTRAINT workout_exercises_workout_id_foreign FOREIGN KEY(workout_id) REFERENCES workouts (id) ON DELETE CASCADE, 
    CONSTRAINT workout_exercises_exercise_id_foreign FOREIGN KEY(exercise_id) REFERENCES exercises (id) ON DELETE RESTRICT
);
CREATE INDEX workout_exercises_exercise_id_index ON workout_exercises (exercise_id);
CREATE TABLE workout_sessions (
    id BIGSERIAL NOT NULL, 
    user_id BIGINT NOT NULL, 
    workout_id BIGINT, 
    workout_name VARCHAR(120) NOT NULL, 
    status VARCHAR(15) DEFAULT 'in_progress' NOT NULL, 
    started_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, 
    finished_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    duration_minutes SMALLINT, 
    total_volume_kg NUMERIC(10, 1) DEFAULT '0' NOT NULL, 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT workout_sessions_pkey PRIMARY KEY (id), 
    CONSTRAINT workout_sessions_status_check CHECK (status IN ('in_progress', 'completed', 'canceled')), 
    CONSTRAINT workout_sessions_user_id_foreign FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT workout_sessions_workout_id_foreign FOREIGN KEY(workout_id) REFERENCES workouts (id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX workout_sessions_user_id_in_progress_unique ON workout_sessions (user_id) WHERE status = 'in_progress';
CREATE INDEX workout_sessions_user_id_started_at_index ON workout_sessions (user_id, started_at);
CREATE TABLE workout_session_exercises (
    id BIGSERIAL NOT NULL, 
    workout_session_id BIGINT NOT NULL, 
    exercise_id BIGINT NOT NULL, 
    position SMALLINT NOT NULL, 
    completed BOOLEAN DEFAULT 'false' NOT NULL, 
    sets SMALLINT NOT NULL, 
    reps SMALLINT NOT NULL, 
    load_kg NUMERIC(5, 1), 
    created_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    updated_at TIMESTAMP(0) WITHOUT TIME ZONE, 
    CONSTRAINT workout_session_exercises_pkey PRIMARY KEY (id), 
    CONSTRAINT workout_session_exercises_workout_session_id_exercise_id_unique UNIQUE (workout_session_id, exercise_id), 
    CONSTRAINT workout_session_exercises_workout_session_id_foreign FOREIGN KEY(workout_session_id) REFERENCES workout_sessions (id) ON DELETE CASCADE, 
    CONSTRAINT workout_session_exercises_exercise_id_foreign FOREIGN KEY(exercise_id) REFERENCES exercises (id) ON DELETE RESTRICT
);
"""

TABLES = [
    "workout_session_exercises", "workout_sessions", "workout_exercises", "routine_activities",
    "planned_activities", "workouts", "profiles", "meals", "goals", "exercise_muscle_group",
    "body_measurements", "users", "muscle_groups", "exercises",
]


def upgrade() -> None:
    for statement in DDL.split(";"):
        if statement.strip():
            op.execute(statement)


def downgrade() -> None:
    for table in TABLES:
        op.execute(f"DROP TABLE IF EXISTS {table} CASCADE")
