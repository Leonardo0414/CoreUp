import { api, fetchCsrfCookie } from '../../lib/api'
import type {
  ApiMessage,
  ApiResource,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from '../../types/api'

export async function getMe(): Promise<User> {
  const response = await api.get<ApiResource<User>>('/auth/me')
  return response.data.data
}

export async function register(payload: RegisterPayload): Promise<User> {
  await fetchCsrfCookie()
  const response = await api.post<ApiResource<User>>('/auth/register', payload)
  return response.data.data
}

export async function login(payload: LoginPayload): Promise<User> {
  await fetchCsrfCookie()
  const response = await api.post<ApiResource<User>>('/auth/login', payload)
  return response.data.data
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout')
}

export async function forgotPassword(payload: ForgotPasswordPayload): Promise<ApiMessage> {
  await fetchCsrfCookie()
  const response = await api.post<ApiMessage>('/auth/forgot-password', payload)
  return response.data
}

export async function resetPassword(payload: ResetPasswordPayload): Promise<ApiMessage> {
  await fetchCsrfCookie()
  const response = await api.post<ApiMessage>('/auth/reset-password', payload)
  return response.data
}
