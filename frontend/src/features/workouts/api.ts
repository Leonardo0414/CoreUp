import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

export type NewWorkoutInput = {
  letter: string
  name: string
  description?: string
  level: string
  estimated_minutes: number
  exercises: {
    exercise_id: number
    sets: number
    reps_min: number
    reps_max: number
    rest_seconds: number
  }[]
}

export function useCreateWorkout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (workout: NewWorkoutInput) => {
      const response = await api.post('/workouts', workout)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts'] })
    },
  })
}

export function useUpdateWorkout() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number
      data: NewWorkoutInput
    }) => {
      const response = await api.put(`/workouts/${id}`, data)
      return response.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts'] })
    },
  })
}

export function useDeleteWorkout() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/workouts/${id}`)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts'] })
    },
  })
}
