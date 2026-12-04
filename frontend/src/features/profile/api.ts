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
