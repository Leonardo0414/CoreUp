import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ApiResource, ExerciseDetail } from '../../types/api'

export function useExercise(id: number | undefined, workoutId?: number) {
  return useQuery({
    queryKey: ['exercises', id, workoutId],
    queryFn: async () => {
      const r = await api.get<ApiResource<ExerciseDetail>>(`/exercises/${id}`, {
        params: workoutId ? { workout_id: workoutId } : {},
      })
      return r.data.data
    },
    enabled: id !== undefined,
  })
}

export function useExercises() {
  return useQuery({
    queryKey: ['exercises', 'list'],
    queryFn: async () => {
      const response = await api.get<
        ApiResource<Array<{ id: number; name: string }>>
      >('/exercises')

      return response.data.data
    },
  })
}
