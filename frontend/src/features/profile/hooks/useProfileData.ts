import { useGoals, useProfile } from '../api'

/** Reúne perfil e metas da tela de Perfil. */
export function useProfileData() {
  const { data: profile, isLoading: loadingProfile } = useProfile()
  const { data: goals = [], isLoading: loadingGoals } = useGoals()
  return { profile, goals, isLoading: loadingProfile || loadingGoals }
}
