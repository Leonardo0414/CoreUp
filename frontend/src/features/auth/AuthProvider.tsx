import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { type ReactNode, useMemo } from 'react'
import type { LoginPayload, RegisterPayload, User } from '../../types/api'
import * as authApi from './api'
import { AuthContext, type AuthContextValue, meQueryKey } from './AuthContext'


async function fetchSessionUser(): Promise<User | null> {
  try {
    return await authApi.getMe()
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return null
    throw error
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: meQueryKey,
    queryFn: fetchSessionUser,
    retry: false,
    staleTime: Infinity,
  })

  const value = useMemo<AuthContextValue>(() => {
    async function authenticate(request: Promise<User>): Promise<User> {
      const user = await request
      queryClient.setQueryData(meQueryKey, user)
      return user
    }

    return {
      user: data ?? null,
      isLoading,
      login: (payload: LoginPayload) => authenticate(authApi.login(payload)),
      register: (payload: RegisterPayload) => authenticate(authApi.register(payload)),
      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          queryClient.clear()
          queryClient.setQueryData(meQueryKey, null)
        }
      },
    }
  }, [data, isLoading, queryClient])

  return <AuthContext value={value}>{children}</AuthContext>
}
