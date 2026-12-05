import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ValidationErrorBody } from '../types/api'
import { queryClient } from './query-client'

const IS_MOCK = import.meta.env.VITE_MOCK === 'true'

const TOKEN_KEY = 'coreup.token'
const PUBLIC_PATHS = ['/login', '/cadastro', '/esqueci-senha', '/redefinir-senha']
const SESSION_PROBE_URL = '/auth/me'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

async function mockAdapter(config: InternalAxiosRequestConfig) {
  const { mockHandle } = await import('./mock-handler')
  const response = mockHandle(config)
  if (response) {
    if (response.status >= 400) {
      return Promise.reject(new axios.AxiosError(`Mock ${response.status}`, undefined, config, null, response))
    }
    return response
  }
  return Promise.reject(new Error(`Mock: rota não mapeada — ${config.url}`))
}

export const api = axios.create({
  baseURL: IS_MOCK ? '/mock' : `${import.meta.env.VITE_API_URL}/api/v1`,
  headers: { Accept: 'application/json' },
  ...(IS_MOCK ? { adapter: mockAdapter } : {}),
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

api.interceptors.response.use(undefined, (error: AxiosError) => {
  if (error.response?.status === 401) {
    clearToken()
    if (error.config?.url !== SESSION_PROBE_URL && !PUBLIC_PATHS.includes(window.location.pathname)) {
      queryClient.clear()
      window.location.assign('/login')
    }
  }
  return Promise.reject(error)
})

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

export function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401
}
