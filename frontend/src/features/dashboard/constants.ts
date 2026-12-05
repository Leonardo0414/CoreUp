import type { WorkoutLevel } from '../../types/api'

export const DASHBOARD_SUBTITLE =
  'Vamos continuar sua evolução? Hoje é mais um passo para a sua melhor versão.'

export const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Seg',
  2: 'Ter',
  3: 'Qua',
  4: 'Qui',
  5: 'Sex',
  6: 'Sáb',
  7: 'Dom',
}

export const LEVEL_LABELS: Record<WorkoutLevel, string> = {
  beginner: 'Iniciante',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
}
