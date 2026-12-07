import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ApiResource, BodyMeasurementPayload, Goal, Profile } from '../../types/api'

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => (await api.get<ApiResource<Profile>>('/profile')).data.data,
  })
}

export function useGoals() {
  return useQuery({
    queryKey: ['goals'],
    queryFn: async () => (await api.get<ApiResource<Goal[]>>('/goals')).data.data,
  })
}

export function useAddMeasurement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: BodyMeasurementPayload) => api.post('/body-measurements', p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] })
      qc.invalidateQueries({ queryKey: ['evolution'] })
    },
  })
}


export type ProfileUpdateInput = {
  name?: string
  email?: string
  current_password?: string
  birth_date?: string | null
  location?: string | null
  height_m?: number | null
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: ProfileUpdateInput) => {
      const response = await api.patch<ApiResource<Profile>>('/profile', data)
      return response.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: {
      current_password: string
      password: string
      password_confirmation: string
    }) => {
      await api.put('/profile/password', data)
    },
  })
}

export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: {
      daily_calorie_goal: number
      weekly_workout_goal: number
    }) => {
      const response = await api.patch<ApiResource<Profile>>(
        '/profile/settings', data
      )
      return response.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['nutrition-summary'] })
    },
  })
}
