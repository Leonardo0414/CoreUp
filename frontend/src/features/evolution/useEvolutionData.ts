import {
  useBodyMeasurements,
  useEvolutionOverview,
  useMonthlyPerformance,
  useWeightChart,
  useWorkoutFrequency,
} from './api'
import type { PositiveDirection } from './utils'

/** Agrega as consultas da tela de Evolução e deriva os estados da página. */
export function useEvolutionData() {
  const overview = useEvolutionOverview('3m')
  const weightChart = useWeightChart('3m')
  const workoutFrequency = useWorkoutFrequency('4w')
  const monthlyPerformance = useMonthlyPerformance('3m')
  const measurements = useBodyMeasurements()

  const isLoading =
    overview.isLoading ||
    weightChart.isLoading ||
    workoutFrequency.isLoading ||
    monthlyPerformance.isLoading ||
    measurements.isLoading

  const goalType = overview.data?.primary_goal_type ?? null
  // Metas de perda: diminuir o peso é o sentido positivo.
  const weightPositive: PositiveDirection =
    goalType === 'lose_weight' || goalType === 'lose_fat' ? 'down' : 'up'

  return {
    isLoading,
    hasData: (measurements.data?.length ?? 0) > 0,
    overview: overview.data,
    weightChart: weightChart.data ?? [],
    workoutFrequency: workoutFrequency.data ?? [],
    monthlyPerformance: monthlyPerformance.data ?? [],
    measurements: measurements.data ?? [],
    weightPositive,
  }
}
