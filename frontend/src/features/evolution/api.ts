import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type {
  ApiResource,
  BodyMeasurement,
  EvolutionOverview,
  MonthlyPerformancePoint,
  WeightChartPoint,
  WorkoutFrequencyPoint,
} from '../../types/api'

type PaginatedResponse<T> = {
  data: T[]
  meta: { current_page: number; total: number; per_page: number; last_page: number }
}

async function getEvolutionOverview(period: string): Promise<EvolutionOverview> {
  const response = await api.get<ApiResource<EvolutionOverview>>('/evolution/overview', {
    params: { period },
  })
  return response.data.data
}

async function getWeightChart(period: string): Promise<WeightChartPoint[]> {
  const response = await api.get<ApiResource<WeightChartPoint[]>>('/evolution/weight-chart', {
    params: { period },
  })
  return response.data.data
}

async function getWorkoutFrequency(period: string): Promise<WorkoutFrequencyPoint[]> {
  const response = await api.get<ApiResource<WorkoutFrequencyPoint[]>>(
    '/evolution/workout-frequency',
    { params: { period } },
  )
  return response.data.data
}

async function getMonthlyPerformance(period: string): Promise<MonthlyPerformancePoint[]> {
  const response = await api.get<ApiResource<MonthlyPerformancePoint[]>>(
    '/evolution/monthly-performance',
    { params: { period } },
  )
  return response.data.data
}

async function getBodyMeasurements(perPage = 50): Promise<BodyMeasurement[]> {
  const response = await api.get<PaginatedResponse<BodyMeasurement>>('/body-measurements', {
    params: { per_page: perPage, sort: '-measured_at' },
  })
  return response.data.data
}

export function useEvolutionOverview(period = '3m') {
  return useQuery({
    queryKey: ['evolution', 'overview', period],
    queryFn: () => getEvolutionOverview(period),
  })
}

export function useWeightChart(period = '3m') {
  return useQuery({
    queryKey: ['evolution', 'weight-chart', period],
    queryFn: () => getWeightChart(period),
  })
}

export function useWorkoutFrequency(period = '4w') {
  return useQuery({
    queryKey: ['evolution', 'workout-frequency', period],
    queryFn: () => getWorkoutFrequency(period),
  })
}

export function useMonthlyPerformance(period = '3m') {
  return useQuery({
    queryKey: ['evolution', 'monthly-performance', period],
    queryFn: () => getMonthlyPerformance(period),
  })
}

export function useBodyMeasurements() {
  return useQuery({
    queryKey: ['evolution', 'body-measurements'],
    queryFn: () => getBodyMeasurements(50),
  })
}
