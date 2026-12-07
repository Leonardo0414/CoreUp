import type {
  BodyMeasurement,
  DashboardData,
  EvolutionOverview,
  ExerciseDetail,
  Goal,
  MealListResponse,
  MonthlyPerformancePoint,
  NutritionSummary,
  PlannedActivity,
  Profile,
  RoutineActivity,
  SearchResults,
  UpcomingActivity,
  WeekSummary,
  WeightChartPoint,
  WorkoutDetail,
  WorkoutFrequencyPoint,
  WorkoutSession,
  WorkoutSummary,
  User,
} from '../types/api'

export const MOCK_USER: User = {
  id: 1,
  name: 'Tainara Klaus',
  first_name: 'Tainara',
  email: 'tainara.klaus@coreup.com',
  avatar_url: null,
  gender: 'female',
  is_premium: true,
}

export const MOCK_DASHBOARD: DashboardData = {
  today: new Date().toISOString().slice(0, 10),
  greeting_name: 'Tainara',
  stats: {
    weekly_workouts: { completed: 3, goal: 5, percent: 60 },
    average_daily_calories: { value: 2148, change_percent: 4.2 },
    monthly_evolution: { metric: 'weight_kg', change_percent: -1.8 },
    streak: { days: 12, change_days: 3 },
  },
  today_workout: {
    status: 'workout',
    training_plan: 'Hipertrofia',
    workout: {
      id: 1,
      letter: 'A',
      name: 'Peito, Ombro e Tríceps',
      level: 'intermediate',
      estimated_minutes: 50,
      exercises_count: 7,
      description: 'Foco no desenvolvimento de peito, ombros e tríceps.',
      image_url: null,
    },
    active_session_id: null,
  },
  weekly_activity: [
    { date: '', weekday: 1, percent: 100 },
    { date: '', weekday: 2, percent: 85 },
    { date: '', weekday: 3, percent: 0 },
    { date: '', weekday: 4, percent: 92 },
    { date: '', weekday: 5, percent: 60 },
    { date: '', weekday: 6, percent: 0 },
    { date: '', weekday: 7, percent: 0 },
  ],
  week_summary: {
    percent: 60,
    workouts_completed: 3,
    workouts_planned: 5,
    training_minutes: 145,
    calories_consumed: 2148,
  },
  highlights: {
    streak_days: 12,
    streak_change_days: 3,
    performance_change_percent: 8.5,
    average_daily_calories: 2148,
    calories_on_target: true,
  },
}

export const MOCK_WORKOUTS: WorkoutSummary[] = [
  { id: 1, letter: 'A', name: 'Peito, Ombro e Tríceps', level: 'intermediate', estimated_minutes: 50, exercises_count: 7 },
  { id: 2, letter: 'B', name: 'Costas e Bíceps', level: 'intermediate', estimated_minutes: 45, exercises_count: 6 },
  { id: 3, letter: 'C', name: 'Pernas e Glúteos', level: 'intermediate', estimated_minutes: 60, exercises_count: 8 },
  { id: 4, letter: 'D', name: 'Cardio e Core', level: 'beginner', estimated_minutes: 35, exercises_count: 5 },
]

export const MOCK_WORKOUT_DETAIL: WorkoutDetail = {
  id: 1,
  letter: 'A',
  name: 'Peito, Ombro e Tríceps',
  level: 'intermediate',
  estimated_minutes: 50,
  exercises_count: 7,
  description: 'Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores.',
  image_url: null,
  exercises: [
    { id: 1, position: 1, sets: 4, reps_min: 8, reps_max: 12, rest_seconds: 90, exercise: { id: 1, slug: 'supino-reto', name: 'Supino Reto', unit: 'reps', thumbnail_url: null } },
    { id: 2, position: 2, sets: 4, reps_min: 8, reps_max: 12, rest_seconds: 90, exercise: { id: 2, slug: 'supino-inclinado', name: 'Supino Inclinado', unit: 'reps', thumbnail_url: null } },
    { id: 3, position: 3, sets: 3, reps_min: 8, reps_max: 12, rest_seconds: 60, exercise: { id: 3, slug: 'desenvolvimento-militar', name: 'Desenvolvimento Militar', unit: 'reps', thumbnail_url: null } },
    { id: 4, position: 4, sets: 3, reps_min: 12, reps_max: 15, rest_seconds: 45, exercise: { id: 4, slug: 'elevacao-lateral', name: 'Elevação Lateral', unit: 'reps', thumbnail_url: null } },
    { id: 5, position: 5, sets: 3, reps_min: 10, reps_max: 12, rest_seconds: 60, exercise: { id: 5, slug: 'crucifixo-com-halteres', name: 'Crucifixo com Halteres', unit: 'reps', thumbnail_url: null } },
    { id: 6, position: 6, sets: 3, reps_min: 10, reps_max: 12, rest_seconds: 60, exercise: { id: 6, slug: 'triceps-na-polia', name: 'Tríceps na Polia', unit: 'reps', thumbnail_url: null } },
    { id: 7, position: 7, sets: 3, reps_min: 10, reps_max: 12, rest_seconds: 60, exercise: { id: 7, slug: 'triceps-frances', name: 'Tríceps Francês', unit: 'reps', thumbnail_url: null } },
  ],
}

export const MOCK_EXERCISE: ExerciseDetail = {
  id: 1,
  slug: 'supino-reto',
  name: 'Supino Reto',
  description: 'Exercício fundamental para desenvolvimento do peitoral maior. Realizado deitado no banco plano com barra ou halteres.',
  unit: 'reps',
  suggested_sets_min: 3,
  suggested_sets_max: 5,
  suggested_reps_min: 8,
  suggested_reps_max: 12,
  muscle_groups: [
    { slug: 'peito', name: 'Peitoral', role: 'primary' },
    { slug: 'triceps', name: 'Tríceps', role: 'secondary' },
    { slug: 'ombro-anterior', name: 'Deltoide Anterior', role: 'secondary' },
  ],
  tips: [
    'Mantenha as escápulas retraídas e deprimidas durante todo o movimento.',
    'Controle a descida da barra por 2–3 segundos.',
    'Não deixe os cotovelos ultrapassarem 90° para proteger o ombro.',
  ],
  media: {
    female: { image_url: null, video_url: null },
    male: { image_url: null, video_url: null },
  },
  default_version: 'female',
  prescription: {
    workout_id: 1,
    sets: 4,
    reps_min: 8,
    reps_max: 12,
    rest_seconds: 90,
  },
}

const TODAY = new Date().toISOString().slice(0, 10)

export const MOCK_NUTRITION_SUMMARY: NutritionSummary = {
  date: TODAY,
  calories_consumed: 2150,
  calorie_goal: 2700,
  goal_percent: 79.6,
  goal_percent_change_pp: 4.2,
  macros: {
    protein: { grams: 142, percent: 26.4 },
    carbs: { grams: 272, percent: 50.6 },
    fat: { grams: 62, percent: 23 },
  },
  meals_count: 4,
}

export const MOCK_MEALS: MealListResponse = {
  data: [
    { id: 1, type: 'breakfast', eaten_on: TODAY, eaten_at: '07:30', description: 'Aveia com frutas e whey', calories: 450, protein_g: 32, carbs_g: 58, fat_g: 9, image_url: null },
    { id: 2, type: 'lunch', eaten_on: TODAY, eaten_at: '12:30', description: 'Arroz, feijão, frango e salada', calories: 750, protein_g: 55, carbs_g: 90, fat_g: 18, image_url: null },
    { id: 3, type: 'afternoon_snack', eaten_on: TODAY, eaten_at: '16:30', description: 'Iogurte grego com granola', calories: 300, protein_g: 22, carbs_g: 35, fat_g: 7, image_url: null },
    { id: 4, type: 'dinner', eaten_on: TODAY, eaten_at: '20:00', description: 'Salmão grelhado com batata doce', calories: 650, protein_g: 48, carbs_g: 72, fat_g: 18, image_url: null },
  ],
  meta: { total_calories: 2150 },
}

export const MOCK_EVOLUTION_OVERVIEW: EvolutionOverview = {
  period: { key: '3m', from: '2026-09-04', to: '2026-12-04' },
  current: {
    weight_kg: 63.2,
    waist_cm: 72,
    arm_cm: 31,
    thigh_cm: 56,
    bmi: 22.4,
    height_m: 1.68,
  },
  changes: {
    weight_kg: { absolute: -1.3, percent: -2.0 },
    waist_cm: { absolute: -2, percent: -2.7 },
    arm_cm: { absolute: 1, percent: 3.3 },
    thigh_cm: { absolute: -1, percent: -1.75 },
    bmi: { absolute: -0.5, percent: -2.2 },
  },
  average_weekly_workouts: 3.8,
  performance_change_percent: 8.5,
  primary_goal_type: 'gain_muscle',
}

export const MOCK_WEIGHT_CHART: WeightChartPoint[] = [
  { date: '2026-09-10', weight_kg: 64.5 },
  { date: '2026-09-24', weight_kg: 64.1 },
  { date: '2026-10-08', weight_kg: 63.8 },
  { date: '2026-10-22', weight_kg: 63.5 },
  { date: '2026-11-05', weight_kg: 63.4 },
  { date: '2026-11-19', weight_kg: 63.2 },
  { date: '2026-12-03', weight_kg: 63.2 },
]

export const MOCK_WORKOUT_FREQUENCY: WorkoutFrequencyPoint[] = [
  { week_start: '2026-10-06', label_index: 1, workouts: 4 },
  { week_start: '2026-10-13', label_index: 2, workouts: 3 },
  { week_start: '2026-10-20', label_index: 3, workouts: 5 },
  { week_start: '2026-10-27', label_index: 4, workouts: 4 },
  { week_start: '2026-11-03', label_index: 5, workouts: 3 },
  { week_start: '2026-11-10', label_index: 6, workouts: 5 },
  { week_start: '2026-11-17', label_index: 7, workouts: 4 },
  { week_start: '2026-11-24', label_index: 8, workouts: 3 },
]

export const MOCK_MONTHLY_PERFORMANCE: MonthlyPerformancePoint[] = [
  { month: '2026-09', workouts: 14, volume_kg: 8420 },
  { month: '2026-10', workouts: 18, volume_kg: 9150 },
  { month: '2026-11', workouts: 16, volume_kg: 9800 },
  { month: '2026-12', workouts: 6, volume_kg: 3900 },
]

export const MOCK_BODY_MEASUREMENTS: BodyMeasurement[] = [
  { id: 5, measured_at: '2026-12-03', weight_kg: 63.2, waist_cm: 72, arm_cm: 31, thigh_cm: 56, bmi: 22.4, weight_change: { absolute: -0.2, percent: -0.3 }, is_latest: true },
  { id: 4, measured_at: '2026-11-19', weight_kg: 63.4, waist_cm: 73, arm_cm: 30.5, thigh_cm: 56.5, bmi: 22.5, weight_change: { absolute: -0.4, percent: -0.6 }, is_latest: false },
  { id: 3, measured_at: '2026-11-05', weight_kg: 63.8, waist_cm: 73.5, arm_cm: 30, thigh_cm: 57, bmi: 22.6, weight_change: { absolute: -0.3, percent: -0.5 }, is_latest: false },
  { id: 2, measured_at: '2026-10-22', weight_kg: 64.1, waist_cm: 74, arm_cm: 30, thigh_cm: 57, bmi: 22.7, weight_change: { absolute: -0.4, percent: -0.6 }, is_latest: false },
  { id: 1, measured_at: '2026-09-10', weight_kg: 64.5, waist_cm: 74, arm_cm: 30, thigh_cm: 57, bmi: 22.9, weight_change: null, is_latest: false },
]

const makeDate = (daysFromToday: number) => {
  const d = new Date()
  d.setDate(d.getDate() + daysFromToday)
  return d.toISOString().slice(0, 10)
}

export const MOCK_PLANNED_ACTIVITIES: PlannedActivity[] = [
  { id: 1, date: makeDate(-2), type: 'workout', workout: { id: 1, letter: 'A', name: 'Peito, Ombro e Tríceps', estimated_minutes: 50 }, duration_minutes: 50, completed: true },
  { id: 2, date: makeDate(-1), type: 'workout', workout: { id: 2, letter: 'B', name: 'Costas e Bíceps', estimated_minutes: 45 }, duration_minutes: 45, completed: true },
  { id: 3, date: makeDate(0), type: 'workout', workout: { id: 3, letter: 'C', name: 'Pernas e Glúteos', estimated_minutes: 60 }, duration_minutes: 60, completed: false },
  { id: 4, date: makeDate(1), type: 'rest', workout: null, duration_minutes: null, completed: false },
  { id: 5, date: makeDate(2), type: 'workout', workout: { id: 1, letter: 'A', name: 'Peito, Ombro e Tríceps', estimated_minutes: 50 }, duration_minutes: 50, completed: false },
  { id: 6, date: makeDate(3), type: 'cardio', workout: null, duration_minutes: 30, completed: false },
  { id: 7, date: makeDate(4), type: 'workout', workout: { id: 4, letter: 'D', name: 'Cardio e Core', estimated_minutes: 35 }, duration_minutes: 35, completed: false },
]

export const MOCK_UPCOMING_ACTIVITIES: UpcomingActivity[] = [
  { id: 3, date: makeDate(0), type: 'workout', workout: { id: 3, letter: 'C', name: 'Pernas e Glúteos' }, duration_minutes: 60, days_from_today: 0 },
  { id: 4, date: makeDate(1), type: 'rest', workout: null, duration_minutes: null, days_from_today: 1 },
  { id: 5, date: makeDate(2), type: 'workout', workout: { id: 1, letter: 'A', name: 'Peito, Ombro e Tríceps' }, duration_minutes: 50, days_from_today: 2 },
  { id: 6, date: makeDate(3), type: 'cardio', workout: null, duration_minutes: 30, days_from_today: 3 },
  { id: 7, date: makeDate(4), type: 'workout', workout: { id: 4, letter: 'D', name: 'Cardio e Core' }, duration_minutes: 35, days_from_today: 4 },
]

export const MOCK_WEEK_SUMMARY: WeekSummary = {
  week_start: makeDate(-3),
  week_end: makeDate(3),
  completed_percent: 60,
  workouts: { count: 2, letters: ['A', 'B'] },
  cardio_sessions: 0,
  diet_days: 4,
  rest_days: 0,
}

export const MOCK_ROUTINE_ACTIVITIES: RoutineActivity[] = [
  { id: 1, weekday: 1, type: 'workout', workout: { id: 1, letter: 'A' }, duration_minutes: 50 },
  { id: 2, weekday: 2, type: 'workout', workout: { id: 2, letter: 'B' }, duration_minutes: 45 },
  { id: 3, weekday: 3, type: 'rest', workout: null, duration_minutes: null },
  { id: 4, weekday: 4, type: 'workout', workout: { id: 3, letter: 'C' }, duration_minutes: 60 },
  { id: 5, weekday: 5, type: 'cardio', workout: null, duration_minutes: 30 },
  { id: 6, weekday: 6, type: 'workout', workout: { id: 1, letter: 'A' }, duration_minutes: 50 },
  { id: 7, weekday: 7, type: 'rest', workout: null, duration_minutes: null },
]

export const MOCK_PROFILE: Profile = {
  id: 1,
  name: 'Tainara Klaus',
  email: 'tainara.klaus@coreup.com',
  avatar_url: null,
  is_premium: true,
  gender: 'female',
  birth_date: '1994-03-14',
  age: 32,
  location: 'Florianópolis, SC – Brasil',
  training_plan: 'Hipertrofia',
  daily_calorie_goal: 2700,
  weekly_workout_goal: 5,
  measurements: {
    weight_kg: 63.2,
    height_m: 1.68,
    bmi: 22.4,
    bmi_category: 'normal',
    measured_at: '2026-12-03',
  },
}

export const MOCK_GOALS: Goal[] = [
  { id: 1, title: 'Ganhar massa muscular', type: 'gain_muscle', target_value: null, is_primary: true, is_continuous: true, due_date: null, achieved_at: null },
  { id: 2, title: 'Reduzir 4 kg de gordura', type: 'lose_fat', target_value: 4.0, is_primary: false, is_continuous: false, due_date: '2027-04-30', achieved_at: null },
  { id: 3, title: 'Melhorar o condicionamento físico', type: 'improve_conditioning', target_value: null, is_primary: false, is_continuous: true, due_date: null, achieved_at: null },
]

export const MOCK_ACTIVE_SESSION: WorkoutSession | null = null

export const MOCK_SEARCH_RESULTS: SearchResults = {
  workouts: MOCK_WORKOUTS.map(w => ({ id: w.id, letter: w.letter, name: w.name })),
  exercises: [
    { id: 1, slug: 'supino-reto', name: 'Supino Reto' },
    { id: 2, slug: 'agachamento', name: 'Agachamento Livre' },
  ],
  meals: [],
  goals: MOCK_GOALS.map(g => ({ id: g.id, title: g.title })),
}
