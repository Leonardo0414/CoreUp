import type { ActivityType, PlannedActivity, UpcomingActivity } from '../../types/api'

export const chipClasses: Record<ActivityType, string> = {
  workout: 'bg-blue-100 text-blue-700',
  cardio: 'bg-orange-100 text-orange-700',
  diet: 'bg-green-100 text-green-700',
  rest: 'bg-gray-100 text-gray-600',
}

export type LegendItem = { label: string; className: string }

export const LEGEND: LegendItem[] = [
  { label: 'Treino', className: chipClasses.workout },
  { label: 'Cardio', className: chipClasses.cardio },
  { label: 'Dieta', className: chipClasses.diet },
  { label: 'Descanso', className: chipClasses.rest },
]

/** Rótulo curto de uma atividade (chip do calendário e lista de próximas). */
export function activityLabel(activity: PlannedActivity | UpcomingActivity): string {
  if (activity.type === 'workout' && activity.workout) return `Treino ${activity.workout.letter}`
  if (activity.type === 'cardio') return 'Cardio'
  if (activity.type === 'diet') return 'Dieta'
  return 'Descanso'
}
