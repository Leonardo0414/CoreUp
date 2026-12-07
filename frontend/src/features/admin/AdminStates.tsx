import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

export function ListLoading() {
  return (
    <Card className="flex items-center justify-center gap-3 text-text-muted" role="status">
      <LoaderCircle size={24} className="animate-spin text-primary-500" aria-hidden />
      Carregando…
    </Card>
  )
}

export function ListError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center" role="alert">
      <AlertCircle size={28} className="text-danger-600" aria-hidden />
      <p className="text-text">Não foi possível carregar os dados.</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Tentar novamente
      </Button>
    </Card>
  )
}

export function ListEmpty({ message }: { message: string }) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center text-text-muted">
      <Inbox size={28} aria-hidden />
      <p>{message}</p>
    </Card>
  )
}
