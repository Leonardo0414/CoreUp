import { Navigate, Outlet } from 'react-router'
import { useAuth } from './AuthContext'
import { SessionLoading } from './SessionLoading'

export function RequireAdmin() {
  const { user, isLoading } = useAuth()

  if (isLoading) return <SessionLoading />
  if (user?.role !== 'admin') return <Navigate to="/" replace />

  return <Outlet />
}
