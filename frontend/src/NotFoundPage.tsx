import { Link } from 'react-router'
import { PageHeader } from './components/ui/PageHeader'

export function NotFoundPage() {
  return (
    <PageHeader
      title="Página não encontrada"
      action={
        <Link to="/" className="font-semibold text-primary-500 hover:underline">
          Início
        </Link>
      }
    />
  )
}
