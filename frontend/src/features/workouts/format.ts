import { formatNumber } from '../../lib/format'
import type { WorkoutExercise } from '../../types/api'

export function formatExercisesCount(count: number): string {
  return `${formatNumber(count)} ${count === 1 ? 'exercício' : 'exercícios'}`
}

export function formatEstimatedMinutes(minutes: number): string {
  return `≈ ${formatNumber(minutes)} min`
}

export function formatSets(sets: number): string {
  return `${formatNumber(sets)} ${sets === 1 ? 'série' : 'séries'}`
}

export function formatReps({ reps_min, reps_max, exercise }: WorkoutExercise): string {
  const range = reps_min === reps_max ? formatNumber(reps_min) : `${formatNumber(reps_min)} – ${formatNumber(reps_max)}`
  return exercise.unit === 'seconds' ? `${range} s` : `${range} repetições`
}

export function formatRest(seconds: number): string {
  return `${formatNumber(seconds)} s de descanso`
}
