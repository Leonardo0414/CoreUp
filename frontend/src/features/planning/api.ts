import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ApiResource, PlannedActivity, UpcomingActivity, WeekSummary } from '../../types/api'

export function usePlannedActivities(from: string, to: string) {
  return useQuery({
    queryKey: ['planned-activities', from, to],
    queryFn: async () => {
      const r = await api.get<{ data: PlannedActivity[] }>('/planned-activities', {
        params: { from, to },
      })
      return r.data.data
    },
    enabled: Boolean(from && to),
  })
}

export function useUpcomingActivities() {
  return useQuery({
    queryKey: ['planning-upcoming'],
    queryFn: async () => {
      const r = await api.get<{ data: UpcomingActivity[] }>('/planning/upcoming')
      return r.data.data
    },
  })
}

export function useWeekSummary(weekStart: string) {
  return useQuery({
    queryKey: ['planning-week-summary', weekStart],
    queryFn: async () => {
      const r = await api.get<ApiResource<WeekSummary>>('/planning/week-summary', {
        params: { week_start: weekStart },
      })
      return r.data.data
    },
    enabled: Boolean(weekStart),
  })
}

export type CreatePlannedActivityInput = {
  date: string
  type: 'workout' | 'cardio' | 'diet' | 'rest'
  workout_id?: number
  duration_minutes?: number
}

export function useCreatePlannedActivity() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (activity: CreatePlannedActivityInput) => {
      const response = await api.post('/planned-activities', activity)
      return response.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['planned-activities'] })
      qc.invalidateQueries({ queryKey: ['planning-upcoming'] })
      qc.invalidateQueries({ queryKey: ['planning-week-summary'] })
    },
  })
}

export function useUpdatePlannedActivity() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number
      data: CreatePlannedActivityInput
    }) => {
      const response = await api.put(
        `/planned-activities/${id}`,
        data
      )
      return response.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['planned-activities'] })
      qc.invalidateQueries({ queryKey: ['planning-upcoming'] })
      qc.invalidateQueries({ queryKey: ['planning-week-summary'] })
    },
  })
}

export function useDeletePlannedActivity() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/planned-activities/${id}`)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['planned-activities'] })
      qc.invalidateQueries({ queryKey: ['planning-upcoming'] })
      qc.invalidateQueries({ queryKey: ['planning-week-summary'] })
    },
  })
}
