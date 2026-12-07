/**
 * Mock handler para ambiente Vercel (sem backend).
 * Intercepta chamadas axios e retorna dados em memória.
 */
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import {
  MOCK_BODY_MEASUREMENTS,
  MOCK_DASHBOARD,
  MOCK_EVOLUTION_OVERVIEW,
  MOCK_EXERCISE,
  MOCK_GOALS,
  MOCK_MEALS,
  MOCK_MONTHLY_PERFORMANCE,
  MOCK_NUTRITION_SUMMARY,
  MOCK_PLANNED_ACTIVITIES,
  MOCK_PROFILE,
  MOCK_ROUTINE_ACTIVITIES,
  MOCK_SEARCH_RESULTS,
  MOCK_UPCOMING_ACTIVITIES,
  MOCK_USER,
  MOCK_WEEK_SUMMARY,
  MOCK_WEIGHT_CHART,
  MOCK_WORKOUT_DETAIL,
  MOCK_WORKOUT_FREQUENCY,
  MOCK_WORKOUTS,
} from './mock-data'

function ok(data: unknown, config: InternalAxiosRequestConfig): AxiosResponse {
  return { data: { data }, status: 200, statusText: 'OK', headers: {}, config }
}

function okRaw(data: unknown, config: InternalAxiosRequestConfig): AxiosResponse {
  return { data, status: 200, statusText: 'OK', headers: {}, config }
}

let sessionIdCounter = 100
let activeSession: ReturnType<typeof buildSession> | null = null

function buildSession(workoutId: number) {
  const workout = MOCK_WORKOUTS.find(w => w.id === workoutId)
  return {
    id: ++sessionIdCounter,
    workout_id: workoutId,
    workout_name: workout?.name ?? 'Treino',
    status: 'in_progress' as const,
    started_at: new Date().toISOString(),
    finished_at: null,
    duration_minutes: null,
    total_volume_kg: 0,
    exercises: [],
  }
}

export function mockHandle(config: InternalAxiosRequestConfig): AxiosResponse | null {
  const url = config.url ?? ''
  const method = (config.method ?? 'get').toLowerCase()

  // Auth
  if (url.includes('/auth/me')) return ok(MOCK_USER, config)
  if (url.includes('/auth/login')) return ok(MOCK_USER, config)
  if (url.includes('/auth/logout')) return ok({ message: 'Logged out' }, config)
  if (url.includes('/auth/register')) return ok(MOCK_USER, config)
  if (url.includes('/auth/forgot-password')) return ok({ message: 'Email enviado' }, config)
  if (url.includes('/auth/reset-password')) return ok({ message: 'Senha redefinida' }, config)

  // Dashboard
  if (url.includes('/dashboard')) return ok(MOCK_DASHBOARD, config)

  // Search
  if (url.includes('/search')) return ok(MOCK_SEARCH_RESULTS, config)

  // Workouts
  if (url.match(/\/workouts\/\d+/)) return ok(MOCK_WORKOUT_DETAIL, config)
  if (url.includes('/workouts')) {
    if (method === 'get') return ok(MOCK_WORKOUTS, config)
  }

  // Exercises
  if (url.match(/\/exercises\/\d+/)) return ok(MOCK_EXERCISE, config)
  if (url.includes('/exercises')) return ok([], config)
  if (url.includes('/muscle-groups')) return ok([], config)

  // Workout sessions
  if (url.includes('/workout-sessions/active')) {
    return ok(activeSession, config)
  }
  if (url.match(/\/workout-sessions\/\d+\/finish/)) {
    const finished = activeSession ? { ...activeSession, status: 'completed' as const, finished_at: new Date().toISOString(), duration_minutes: 45 } : null
    activeSession = null
    return ok(finished, config)
  }
  if (url.match(/\/workout-sessions\/\d+\/cancel/)) {
    activeSession = null
    return ok({ message: 'Cancelado' }, config)
  }
  if (url.match(/\/workout-sessions\/\d+\/exercises\/\d+/)) {
    return ok({}, config)
  }
  if (url.includes('/workout-sessions')) {
    if (method === 'post' && config.data) {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
      activeSession = buildSession(body.workout_id ?? 1)
      return ok(activeSession, config)
    }
    return ok([], config)
  }

  // Nutrition
  if (url.includes('/nutrition/daily-summary')) return ok(MOCK_NUTRITION_SUMMARY, config)
  if (url.includes('/meals')) {
    if (method === 'post') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
      const newMeal = { id: Date.now(), ...body, image_url: null, protein_g: body.protein_g ?? 0, carbs_g: body.carbs_g ?? 0, fat_g: body.fat_g ?? 0 }
      MOCK_MEALS.data.push(newMeal)
      return ok(newMeal, config)
    }
    return okRaw(MOCK_MEALS, config)
  }

  // Evolution
  if (url.includes('/evolution/overview')) return ok(MOCK_EVOLUTION_OVERVIEW, config)
  if (url.includes('/evolution/weight-chart')) return ok(MOCK_WEIGHT_CHART, config)
  if (url.includes('/evolution/workout-frequency')) return ok(MOCK_WORKOUT_FREQUENCY, config)
  if (url.includes('/evolution/monthly-performance')) return ok(MOCK_MONTHLY_PERFORMANCE, config)

  // Body measurements
  if (url.includes('/body-measurements')) {
    if (method === 'post') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
      const newM = { id: Date.now(), ...body, bmi: null, weight_change: null, is_latest: true }
      MOCK_BODY_MEASUREMENTS.unshift(newM)
      return ok(newM, config)
    }
    return ok(MOCK_BODY_MEASUREMENTS, config)
  }

  // Planning
  if (url.includes('/planning/upcoming')) return ok(MOCK_UPCOMING_ACTIVITIES, config)
  if (url.includes('/planning/week-summary')) return ok(MOCK_WEEK_SUMMARY, config)
  if (url.includes('/planning/plan-week')) return ok({ message: 'Semana planejada' }, config)

  // Planned activities
  if (url.match(/\/planned-activities\/\d+\/complete/)) {
    return ok({ message: 'ok' }, config)
  }
  if (url.includes('/planned-activities')) {
    if (method === 'post') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
      const a = { id: Date.now(), completed: false, ...body }
      MOCK_PLANNED_ACTIVITIES.push(a)
      return ok(a, config)
    }
    return ok(MOCK_PLANNED_ACTIVITIES, config)
  }

  // Routine activities
  if (url.includes('/routine-activities')) return ok(MOCK_ROUTINE_ACTIVITIES, config)

  // Profile
  if (url.includes('/profile')) {
    if (method === 'patch' || method === 'put') return ok(MOCK_PROFILE, config)
    return ok(MOCK_PROFILE, config)
  }

  // Goals
  if (url.includes('/goals')) {
    if (method === 'post') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
      const g = { id: Date.now(), is_primary: false, is_continuous: false, target_value: null, due_date: null, achieved_at: null, ...body }
      MOCK_GOALS.push(g)
      return ok(g, config)
    }
    return ok(MOCK_GOALS, config)
  }

  // Sanctum
  if (url.includes('/sanctum/csrf-cookie')) return okRaw('', config)

  return null
}
