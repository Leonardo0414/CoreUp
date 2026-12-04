import { useQuery } from '@tanstack/react-query'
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
