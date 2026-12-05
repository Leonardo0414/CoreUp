import { api, clearToken, setToken } from '../../lib/api'
import type {
  ApiMessage,
  ApiResource,
  AuthTokenResponse,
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
  const response = await api.post<ApiResource<AuthTokenResponse>>('/auth/register', payload)
  setToken(response.data.data.token)
  return response.data.data.user
}

export async function login(payload: LoginPayload): Promise<User> {
  const response = await api.post<ApiResource<AuthTokenResponse>>('/auth/login', payload)
  setToken(response.data.data.token)
  return response.data.data.user
}

export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout')
  } finally {
    clearToken()
  }
}

export async function forgotPassword(payload: ForgotPasswordPayload): Promise<ApiMessage> {
  const response = await api.post<ApiMessage>('/auth/forgot-password', payload)
  return response.data
}

export async function resetPassword(payload: ResetPasswordPayload): Promise<ApiMessage> {
  const response = await api.post<ApiMessage>('/auth/reset-password', payload)
  return response.data
}
