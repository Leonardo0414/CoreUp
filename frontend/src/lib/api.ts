import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ValidationErrorBody } from '../types/api'
import { queryClient } from './query-client'

const IS_MOCK = import.meta.env.VITE_MOCK === 'true'

const PUBLIC_PATHS = ['/login', '/cadastro', '/esqueci-senha', '/redefinir-senha']
const SESSION_PROBE_URL = '/auth/me'

async function mockAdapter(config: InternalAxiosRequestConfig) {
  const { mockHandle } = await import('./mock-handler')
  const response = mockHandle(config)
  if (response) return response
  return Promise.reject(new Error(`Mock: rota não mapeada — ${config.url}`))
}

export const api = axios.create({
  baseURL: IS_MOCK ? '/mock' : `${import.meta.env.VITE_API_URL}/api/v1`,
  withCredentials: !IS_MOCK,
  withXSRFToken: !IS_MOCK,
  headers: { Accept: 'application/json' },
  ...(IS_MOCK ? { adapter: mockAdapter } : {}),
})

export function fetchCsrfCookie(): Promise<unknown> {
  if (IS_MOCK) return Promise.resolve()
  return axios.get(`${import.meta.env.VITE_API_URL}/sanctum/csrf-cookie`, { withCredentials: true })
}

if (!IS_MOCK) {
  type RetriableConfig = InternalAxiosRequestConfig & { csrfRetried?: boolean }

  api.interceptors.response.use(undefined, async (error: AxiosError) => {
    const status = error.response?.status
    const config = error.config as RetriableConfig | undefined

    if (status === 419 && config && !config.csrfRetried) {
      config.csrfRetried = true
      await fetchCsrfCookie()
      return api.request(config)
    }

    if (status === 401 && config?.url !== SESSION_PROBE_URL && !PUBLIC_PATHS.includes(window.location.pathname)) {
      queryClient.clear()
      window.location.assign('/login')
    }

    return Promise.reject(error)
  })
}

export function getValidationErrors(error: unknown): Record<string, string> | null {
  if (!axios.isAxiosError<ValidationErrorBody>(error) || error.response?.status !== 422) return null

  return Object.fromEntries(
    Object.entries(error.response.data.errors ?? {}).map(([field, messages]) => [field, messages[0]]),
  )
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error) && error.response?.data?.message) {
    return error.response.data.message
  }
  return fallback
}
