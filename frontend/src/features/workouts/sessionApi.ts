import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ApiResource, WorkoutSession } from '../../types/api'

async function getActiveSession(): Promise<WorkoutSession | null> {
  const response = await api.get<{ data: WorkoutSession | null }>('/workout-sessions/active')
  return response.data.data
}

async function startSession(workoutId: number): Promise<WorkoutSession> {
  const response = await api.post<ApiResource<WorkoutSession>>('/workout-sessions', { workout_id: workoutId })
  return response.data.data
}

async function finishSession(sessionId: number): Promise<WorkoutSession> {
  const response = await api.post<ApiResource<WorkoutSession>>(`/workout-sessions/${sessionId}/finish`)
  return response.data.data
}

async function cancelSession(sessionId: number): Promise<void> {
  await api.post(`/workout-sessions/${sessionId}/cancel`)
}

export function useActiveSession() {
  return useQuery({
    queryKey: ['workout-sessions', 'active'],
    queryFn: getActiveSession,
    staleTime: 30_000,
  })
}

export function useStartSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: startSession,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workout-sessions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useFinishSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: finishSession,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workout-sessions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useCancelSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: cancelSession,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workout-sessions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateSessionExercise() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({
      sessionId,
      exerciseId,
      completed,
    }: {
      sessionId: number
      exerciseId: number
      completed: boolean
    }) => {
      const response = await api.patch(
        `/workout-sessions/${sessionId}/exercises/${exerciseId}`,
        { completed }
      )

      return response.data
    },
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ['workout-sessions'],
      })
    },
  })
}
