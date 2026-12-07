import { LoaderCircle } from 'lucide-react'

export function SessionLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-app" role="status">
      <LoaderCircle size={32} className="animate-spin text-primary-500" aria-hidden />
      <span className="sr-only">Carregando…</span>
    </div>
  )
}
