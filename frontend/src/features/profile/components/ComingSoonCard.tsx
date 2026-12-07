import { Card } from '../../../components/ui/Card'

export function ComingSoonCard({ label }: { label: string }) {
  return (
    <Card>
      <p className="py-8 text-center text-sm text-text-muted">
        <span className="font-medium text-text-strong">{label}</span> — Em breve.
      </p>
    </Card>
  )
}
