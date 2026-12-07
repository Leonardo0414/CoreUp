import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { SearchResults } from '../../types/api'

async function search(q: string): Promise<SearchResults> {
  const response = await api.get<{ data: SearchResults }>('/search', { params: { q } })
  return response.data.data
}

export function useSearch(q: string) {
  return useQuery({
    queryKey: ['search', q],
    queryFn: () => search(q),
    enabled: q.trim().length >= 1,
    staleTime: 10_000,
  })
}
