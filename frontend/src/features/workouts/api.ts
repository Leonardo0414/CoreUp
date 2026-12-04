import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ApiResource, WorkoutDetail, WorkoutSummary } from '../../types/api'

async function getWorkouts(): Promise<WorkoutSummary[]> {
  const response = await api.get<ApiResource<WorkoutSummary[]>>('/workouts')
  return response.data.data
}

async function getWorkout(id: number): Promise<WorkoutDetail> {
  const response = await api.get<ApiResource<WorkoutDetail>>(`/workouts/${id}`)
  return response.data.data
}

export function useWorkouts() {
  return useQuery({ queryKey: ['workouts'], queryFn: getWorkouts })
}

export function useWorkout(id: number | undefined) {
  return useQuery({
    queryKey: ['workouts', id],
    queryFn: () => getWorkout(id as number),
    enabled: id !== undefined,
  })
}
