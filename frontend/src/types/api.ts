export type ApiResource<T> = { data: T }

export type ApiMessage = { message: string }

export type ValidationErrorBody = {
  message: string
  errors: Record<string, string[]>
}

export type Gender = 'female' | 'male' | 'not_informed'

export type User = {
  id: number
  name: string
  email: string
  first_name: string
  avatar_url: string | null
  gender: Gender
  is_premium: boolean
  role: UserRole
}

export type UserRole = 'user' | 'admin'

export type AuthTokenResponse = {
  token: string
  token_type: string
  user: User
}

export type RegistrationGoal = 'gain_muscle' | 'lose_weight' | 'improve_conditioning' | 'maintain_health'

export type RegisterPayload = {
  name: string
  email: string
  password: string
  password_confirmation: string
  goal: RegistrationGoal | ''
}

export type LoginPayload = {
  email: string
  password: string
  remember?: boolean
}

export type ForgotPasswordPayload = { email: string }

export type ResetPasswordPayload = {
  token: string
  email: string
  password: string
  password_confirmation: string
}

export type WorkoutLevel = 'beginner' | 'intermediate' | 'advanced'

export type ExerciseUnit = 'reps' | 'seconds'

export type WorkoutSummary = {
  id: number
  letter: string
  name: string
  level: WorkoutLevel
  estimated_minutes: number
  exercises_count: number
}

export type WorkoutExercise = {
  id: number
  position: number
  sets: number
  reps_min: number
  reps_max: number
  rest_seconds: number
  exercise: {
    id: number
    slug: string
    name: string
    unit: ExerciseUnit
    thumbnail_url: string | null
  }
}

export type WorkoutDetail = WorkoutSummary & {
  description: string | null
  image_url: string | null
  exercises: WorkoutExercise[]
}

// ── Exercise Detail ───────────────────────────────────────────────────────────

export type MuscleRole = 'primary' | 'secondary'

export type MuscleGroup = {
  slug: string
  name: string
  role: MuscleRole
}

export type ExerciseMedia = {
  image_url: string | null
  video_url: string | null
}

export type ExercisePrescription = {
  workout_id: number
  sets: number
  reps_min: number
  reps_max: number
  rest_seconds: number
} | null

export type ExerciseDetail = {
  id: number
  slug: string
  name: string
  description: string | null
  unit: ExerciseUnit
  suggested_sets_min: number
  suggested_sets_max: number
  suggested_reps_min: number
  suggested_reps_max: number
  muscle_groups: MuscleGroup[]
  tips: string[]
  media: { female: ExerciseMedia; male: ExerciseMedia }
  default_version: 'female' | 'male'
  prescription: ExercisePrescription
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export type WorkoutTodayStatus = 'workout' | 'rest' | 'none'

export type DashboardData = {
  today: string
  greeting_name: string
  stats: {
    weekly_workouts: { completed: number; goal: number; percent: number }
    average_daily_calories: { value: number; change_percent: number }
    monthly_evolution: { metric: string; change_percent: number }
    streak: { days: number; change_days: number }
  }
  today_workout: {
    status: WorkoutTodayStatus
    training_plan: string | null
    workout: (WorkoutSummary & { description: string | null; image_url: string | null }) | null
    active_session_id: number | null
  }
  weekly_activity: Array<{ date: string; weekday: number; percent: number }>
  week_summary: {
    percent: number
    workouts_completed: number
    workouts_planned: number
    training_minutes: number
    calories_consumed: number
  }
  highlights: {
    streak_days: number
    streak_change_days: number
    performance_change_percent: number
    average_daily_calories: number
    calories_on_target: boolean
  }
}

// ── Nutrition ─────────────────────────────────────────────────────────────────

export type MealType =
  | 'breakfast'
  | 'morning_snack'
  | 'lunch'
  | 'afternoon_snack'
  | 'dinner'
  | 'supper'

export type NutritionSummary = {
  date: string
  calories_consumed: number
  calorie_goal: number
  goal_percent: number
  goal_percent_change_pp: number
  macros: {
    protein: { grams: number; percent: number }
    carbs: { grams: number; percent: number }
    fat: { grams: number; percent: number }
  }
  meals_count: number
}

export type Meal = {
  id: number
  type: MealType
  eaten_on: string
  eaten_at: string
  description: string | null
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  image_url: string | null
}

export type MealListResponse = {
  data: Meal[]
  meta: { total_calories: number }
}

export type MealPayload = {
  type: MealType
  eaten_on: string
  eaten_at: string
  description?: string
  calories: number
  protein_g?: number
  carbs_g?: number
  fat_g?: number
}

// ── Evolution ─────────────────────────────────────────────────────────────────

export type ChangeValue = { absolute: number; percent: number }

export type EvolutionOverview = {
  period: { key: string; from: string; to: string }
  current: {
    weight_kg: number | null
    waist_cm: number | null
    arm_cm: number | null
    thigh_cm: number | null
    bmi: number | null
    height_m: number | null
  } | null
  changes: {
    weight_kg: ChangeValue | null
    waist_cm: ChangeValue | null
    arm_cm: ChangeValue | null
    thigh_cm: ChangeValue | null
    bmi: ChangeValue | null
  } | null
  average_weekly_workouts: number
  performance_change_percent: number
  primary_goal_type: string | null
}

export type WeightChartPoint = { date: string; weight_kg: number }

export type WorkoutFrequencyPoint = { week_start: string; label_index: number; workouts: number }

export type MonthlyPerformancePoint = { month: string; workouts: number; volume_kg: number }

export type BodyMeasurement = {
  id: number
  measured_at: string
  weight_kg: number
  waist_cm: number | null
  arm_cm: number | null
  thigh_cm: number | null
  bmi: number | null
  weight_change: { absolute: number; percent: number } | null
  is_latest: boolean
}

export type BodyMeasurementPayload = {
  measured_at: string
  weight_kg: number
  waist_cm?: number
  arm_cm?: number
  thigh_cm?: number
  height_m?: number
}

// ── Planning ──────────────────────────────────────────────────────────────────

export type ActivityType = 'workout' | 'cardio' | 'diet' | 'rest'

export type PlannedActivity = {
  id: number
  date: string
  type: ActivityType
  workout: { id: number; letter: string; name: string; estimated_minutes: number } | null
  duration_minutes: number | null
  completed: boolean
}

export type UpcomingActivity = {
  id: number
  date: string
  type: ActivityType
  workout: { id: number; letter: string; name: string } | null
  duration_minutes: number | null
  days_from_today: number
}

export type WeekSummary = {
  week_start: string
  week_end: string
  completed_percent: number
  workouts: { count: number; letters: string[] }
  cardio_sessions: number
  diet_days: number
  rest_days: number
}

export type RoutineActivity = {
  id: number
  weekday: number
  type: ActivityType
  workout: { id: number; letter: string } | null
  duration_minutes: number | null
}

// ── Profile & Goals ───────────────────────────────────────────────────────────

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese'

export type Profile = {
  id: number
  name: string
  email: string
  avatar_url: string | null
  is_premium: boolean
  gender: Gender
  birth_date: string | null
  age: number | null
  location: string | null
  training_plan: string | null
  daily_calorie_goal: number
  weekly_workout_goal: number
  measurements: {
    weight_kg: number | null
    height_m: number | null
    bmi: number | null
    bmi_category: BmiCategory | null
    measured_at: string | null
  }
}

export type GoalType =
  | 'gain_muscle'
  | 'lose_weight'
  | 'lose_fat'
  | 'improve_conditioning'
  | 'maintain_health'
  | 'custom'

export type Goal = {
  id: number
  title: string
  type: GoalType
  target_value: number | null
  is_primary: boolean
  is_continuous: boolean
  due_date: string | null
  achieved_at: string | null
}

// ── WorkoutSession ────────────────────────────────────────────────────────────

export type SessionStatus = 'in_progress' | 'completed' | 'canceled'

export type SessionExercise = {
  id: number
  position: number
  exercise: { id: number; name: string; unit: ExerciseUnit }
  completed: boolean
  sets: number
  reps: number
  load_kg: number | null
}

export type WorkoutSession = {
  id: number
  workout_id: number | null
  workout_name: string
  status: SessionStatus
  started_at: string
  finished_at: string | null
  duration_minutes: number | null
  total_volume_kg: number
  exercises: SessionExercise[]
}

// ── Search ────────────────────────────────────────────────────────────────────

export type SearchResults = {
  workouts: Array<{ id: number; letter: string; name: string }>
  exercises: Array<{ id: number; slug: string; name: string }>
  meals: Array<{ id: number; type: MealType; eaten_on: string; description: string | null; calories: number }>
  goals: Array<{ id: number; title: string }>
}

// ── Admin (catálogo) ──────────────────────────────────────────────────────────

export type PaginationMeta = {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type Paginated<T> = { data: T[]; meta: PaginationMeta }

export type AdminMuscleGroup = {
  id: number
  slug: string
  name: string
  is_active: boolean
  exercises_count: number
}

export type MuscleGroupPayload = { name: string; is_active: boolean }

export type AdminExerciseMuscle = { id: number; slug: string; name: string; role: MuscleRole }

export type AdminExercise = {
  id: number
  slug: string
  name: string
  description: string | null
  unit: ExerciseUnit
  suggested_sets_min: number | null
  suggested_sets_max: number | null
  suggested_reps_min: number | null
  suggested_reps_max: number | null
  tips: string[]
  thumbnail_url: string | null
  female_image_url: string | null
  male_image_url: string | null
  female_video_url: string | null
  male_video_url: string | null
  muscle_groups: AdminExerciseMuscle[]
  is_active: boolean
}

export type ExercisePayload = {
  name: string
  description: string | null
  unit: ExerciseUnit
  suggested_sets_min: number | null
  suggested_sets_max: number | null
  suggested_reps_min: number | null
  suggested_reps_max: number | null
  tips: string[]
  thumbnail_url: string | null
  female_image_url: string | null
  male_image_url: string | null
  female_video_url: string | null
  male_video_url: string | null
  muscle_groups: { id: number; role: MuscleRole }[]
  is_active: boolean
}
