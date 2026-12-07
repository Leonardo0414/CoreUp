import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type {
  AdminExercise,
  AdminMuscleGroup,
  ApiResource,
  ExercisePayload,
  MuscleGroupPayload,
  Paginated,
} from '../../types/api'

const PER_PAGE = 12

type ExerciseFilters = { page: number; search: string; muscleGroup: string }

const exercisesKey = ['admin', 'exercises'] as const
const muscleGroupsKey = ['admin', 'muscle-groups'] as const

export function useAdminExercises({ page, search, muscleGroup }: ExerciseFilters) {
  return useQuery({
    queryKey: [...exercisesKey, page, search, muscleGroup],
    queryFn: async () => {
      const r = await api.get<Paginated<AdminExercise>>('/exercises', {
        params: {
          page,
          per_page: PER_PAGE,
          include_inactive: 1,
          ...(search ? { search } : {}),
          ...(muscleGroup ? { muscle_group: muscleGroup } : {}),
        },
      })
      return r.data
    },
    placeholderData: keepPreviousData,
  })
}

export function useAdminMuscleGroups() {
  return useQuery({
    queryKey: muscleGroupsKey,
    queryFn: async () => {
      const r = await api.get<ApiResource<AdminMuscleGroup[]>>('/muscle-groups', { params: { include_inactive: 1 } })
      return r.data.data
    },
  })
}

function useInvalidateCatalog() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] })
    queryClient.invalidateQueries({ queryKey: ['exercises'] })
  }
}

export function useSaveExercise() {
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: async ({ id, payload }: { id?: number; payload: ExercisePayload }) => {
      const r = id
        ? await api.put<ApiResource<AdminExercise>>(`/exercises/${id}`, payload)
        : await api.post<ApiResource<AdminExercise>>('/exercises', payload)
      return r.data.data
    },
    onSuccess: invalidate,
  })
}

export function useDeactivateExercise() {
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/exercises/${id}`),
    onSuccess: invalidate,
  })
}

export function useSaveMuscleGroup() {
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: async ({ id, payload }: { id?: number; payload: MuscleGroupPayload }) => {
      const r = id
        ? await api.put<ApiResource<AdminMuscleGroup>>(`/muscle-groups/${id}`, payload)
        : await api.post<ApiResource<AdminMuscleGroup>>('/muscle-groups', payload)
      return r.data.data
    },
    onSuccess: invalidate,
  })
}

export function useDeactivateMuscleGroup() {
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/muscle-groups/${id}`),
    onSuccess: invalidate,
  })
}
