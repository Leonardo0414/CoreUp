import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { api } from '../../lib/api'
import type { Goal, GoalType } from '../../types/api'

export type GoalInput = {
  title: string
  type: GoalType
  target_value: number | null
  is_continuous: boolean
  due_date: string | null
  is_primary?: boolean
}

function useRefreshGoals() {
  const qc = useQueryClient()

  return () => {
    qc.invalidateQueries({ queryKey: ['goals'] })
    qc.invalidateQueries({ queryKey: ['dashboard'] })
    qc.invalidateQueries({ queryKey: ['profile'] })
  }
}

export function useGoals() {
  return useQuery({
    queryKey: ['goals'],
    queryFn: async () => {
      const response = await api.get<{ data: Goal[] }>('/goals')
      return response.data.data
    },
  })
}

export function useCreateGoal() {
  const refresh = useRefreshGoals()

  return useMutation({
    mutationFn: async (data: GoalInput) => {
      const response = await api.post<{ data: Goal }>(
        '/goals',
        data
      )
      return response.data.data
    },
    onSuccess: refresh,
  })
}

export function useUpdateGoal() {
  const refresh = useRefreshGoals()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number
      data: GoalInput
    }) => {
      const response = await api.put<{ data: Goal }>(
        `/goals/${id}`,
        data
      )
      return response.data.data
    },
    onSuccess: refresh,
  })
}

export function useDeleteGoal() {
  const refresh = useRefreshGoals()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/goals/${id}`)
    },
    onSuccess: refresh,
  })
}

export function useMakePrimaryGoal() {
  const refresh = useRefreshGoals()

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await api.post<{ data: Goal }>(
        `/goals/${id}/make-primary`
      )
      return response.data.data
    },
    onSuccess: refresh,
  })
}
