import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

type PaginationProps = {
  page: number
  lastPage: number
  total: number
  onChange: (page: number) => void
}

export function Pagination({ page, lastPage, total, onChange }: PaginationProps) {
  if (lastPage <= 1) return null

  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-caption text-text-muted" aria-live="polite">
        Página {page} de {lastPage} · {total} {total === 1 ? 'registro' : 'registros'}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" icon={ChevronLeft} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Anterior
        </Button>
        <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
          Próxima
          <ChevronRight size={16} aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
