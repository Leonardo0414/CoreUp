import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './AuthContext'
import { SessionLoading } from './SessionLoading'

export function RequireAuth() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <SessionLoading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />

  return <Outlet />
}
