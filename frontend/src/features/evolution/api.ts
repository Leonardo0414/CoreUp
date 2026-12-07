import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

export type BodyMeasurementInput = {
  measured_at: string
  weight_kg: number
  waist_cm: number | null
  arm_cm: number | null
  thigh_cm: number | null
  height_m: number | null
}

export function useCreateBodyMeasurement() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: BodyMeasurementInput) => {
      const response = await api.post<ApiResource<BodyMeasurement>>(
        '/body-measurements',
        data
      )
      return response.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['evolution'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}


export function useUpdateBodyMeasurement() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number
      data: BodyMeasurementInput
    }) => {
      const response = await api.put<ApiResource<BodyMeasurement>>(
        `/body-measurements/${id}`,
        data
      )
      return response.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['evolution'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}

export function useDeleteBodyMeasurement() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/body-measurements/${id}`)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['evolution'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}
