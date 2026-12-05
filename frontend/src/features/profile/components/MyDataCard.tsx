import { Card } from '../../../components/ui/Card'
import { formatDateLong } from '../../../lib/format'
import type { Profile } from '../../../types/api'
import { GENDER_LABELS } from '../labels'
import { InfoRow } from './InfoRow'

function formatBirth(profile: Profile): string {
  if (!profile.birth_date) return '—'
  const age = profile.age != null ? ` (${profile.age} anos)` : ''
  return `${formatDateLong(profile.birth_date)}${age}`
}

export function MyDataCard({ profile }: { profile: Profile }) {
  return (
    <Card>
      <div className="mb-4">
        <h3 className="font-semibold text-text-strong">Meus dados</h3>
        <p className="text-sm text-text-muted">Seus dados pessoais e de contato na CoreUp.</p>
      </div>
      <InfoRow label="Nome completo" value={profile.name} />
      <InfoRow label="E-mail" value={profile.email} />
      <InfoRow label="Data de nascimento" value={formatBirth(profile)} />
      <InfoRow label="Gênero" value={GENDER_LABELS[profile.gender]} hasChevron />
      <InfoRow label="Localização" value={profile.location ?? '—'} />
    </Card>
  )
}
