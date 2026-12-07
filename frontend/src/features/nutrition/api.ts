import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ApiResource, Meal, MealListResponse, MealPayload, NutritionSummary } from '../../types/api'

export function useNutritionSummary(date?: string) {
  return useQuery({
    queryKey: ['nutrition-summary', date ?? 'today'],
    queryFn: async () => {
      const r = await api.get<ApiResource<NutritionSummary>>('/nutrition/daily-summary', { params: date ? { date } : {} })
      return r.data.data
    },
  })
}

export function useMeals(date: string) {
  return useQuery({
    queryKey: ['meals', date],
    queryFn: async () => {
      const r = await api.get<MealListResponse>('/meals', { params: { date } })
      return r.data
    },
  })
}

export function useCreateMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: MealPayload) => {
      const r = await api.post<ApiResource<Meal>>('/meals', payload)
      return r.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['nutrition-summary'] })
      qc.invalidateQueries({ queryKey: ['meals'] })
    },
  })
}


export function useUpdateMeal() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number
      data: MealPayload
    }) => {
      const response = await api.put<ApiResource<Meal>>(
        `/meals/${id}`,
        data
      )
      return response.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['nutrition-summary'] })
      qc.invalidateQueries({ queryKey: ['meals'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteMeal() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/meals/${id}`)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['nutrition-summary'] })
      qc.invalidateQueries({ queryKey: ['meals'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
