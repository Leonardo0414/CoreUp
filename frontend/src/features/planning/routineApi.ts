import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ActivityType, RoutineActivity } from '../../types/api'

export type RoutineInput = {
  weekday: number
  type: ActivityType
  workout_id?: number
  duration_minutes?: number
}

export function useRoutine() {
  return useQuery({
    queryKey: ['routine-activities'],
    queryFn: async () => {
      const response = await api.get<{ data: RoutineActivity[] }>(
        '/routine-activities'
      )
      return response.data.data
    },
  })
}

export function useSaveRoutine() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (activities: RoutineInput[]) => {
      const response = await api.put<{ data: RoutineActivity[] }>(
        '/routine-activities',
        { activities }
      )
      return response.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['routine-activities'] })
      qc.invalidateQueries({ queryKey: ['planning-week-summary'] })
      qc.invalidateQueries({ queryKey: ['planned-activities'] })
    },
  })
}
