import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ApiResource, DashboardData } from '../../types/api'

async function getDashboard(): Promise<DashboardData> {
  const r = await api.get<ApiResource<DashboardData>>('/dashboard')
  return r.data.data
}

export function useDashboard() {
  return useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
}
