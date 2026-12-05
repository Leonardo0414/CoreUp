import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { formatNumber } from '../../../lib/format'
import type { Profile } from '../../../types/api'
import { BmiScale } from './BmiScale'

function MeasureTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-primary-50 p-3 text-center">
      <span className="text-xs text-text-muted">{label}</span>
      <span className="mt-1 text-lg font-bold text-text-strong">{value}</span>
    </div>
  )
}

type MeasurementsCardProps = { profile: Profile; onOpenModal: () => void }

export function MeasurementsCard({ profile, onOpenModal }: MeasurementsCardProps) {
  const m = profile.measurements

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-text-strong">Minhas medidas</h3>
          <p className="text-sm text-text-muted">
            Acompanhe suas principais medidas e a classificação do seu IMC.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onOpenModal}>
          Atualizar medidas
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <MeasureTile label="Peso" value={m.weight_kg != null ? `${formatNumber(m.weight_kg, 1)} kg` : '—'} />
        <MeasureTile label="Altura" value={m.height_m != null ? `${formatNumber(m.height_m, 2)} m` : '—'} />
        <MeasureTile label="IMC" value={m.bmi != null ? formatNumber(m.bmi, 1) : '—'} />
      </div>

      {m.bmi != null && <BmiScale bmi={m.bmi} category={m.bmi_category} />}
    </Card>
  )
}
