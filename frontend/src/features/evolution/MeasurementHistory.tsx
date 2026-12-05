import { Card } from '../../components/ui/Card'
import { TrendBadge } from '../../components/ui/TrendBadge'
import { formatDateShort, formatNumber, formatSigned } from '../../lib/format'
import type { BodyMeasurement } from '../../types/api'
import { formatMeasure, trendDirection } from './utils'

const COLUMNS = ['Peso (kg)', 'Cintura (cm)', 'Braço (cm)', 'Coxa (cm)', 'IMC', 'Variação de peso']
const cellClass = 'px-4 py-3 text-right tabular-nums text-text'

function MeasurementRow({ measurement: m }: { measurement: BodyMeasurement }) {
  return (
    <tr
      className={
        m.is_latest
          ? 'border-b border-border border-l-2 border-l-primary-500 bg-primary-50'
          : 'border-b border-border hover:bg-surface-muted/50'
      }
    >
      <td className="px-6 py-3 font-medium text-text-strong">
        {formatDateShort(m.measured_at)}
        {m.is_latest && (
          <span className="ml-2 rounded-full bg-primary-500 px-2 py-0.5 text-[10px] font-semibold text-white">
            atual
          </span>
        )}
      </td>
      <td className={cellClass}>{formatNumber(m.weight_kg, 1)}</td>
      <td className={cellClass}>{formatMeasure(m.waist_cm)}</td>
      <td className={cellClass}>{formatMeasure(m.arm_cm)}</td>
      <td className={cellClass}>{formatMeasure(m.thigh_cm)}</td>
      <td className={cellClass}>{formatMeasure(m.bmi)}</td>
      <td className="px-4 py-3 text-right">
        {m.weight_change == null ? (
          <span className="text-text-muted text-caption">— (avaliação inicial)</span>
        ) : (
          <TrendBadge
            direction={trendDirection(m.weight_change, 'down')}
            value={formatSigned(m.weight_change.absolute, 1, 'kg')}
            label={`(${formatSigned(m.weight_change.percent, 1)}%)`}
          />
        )}
      </td>
    </tr>
  )
}

export function MeasurementHistory({ measurements }: { measurements: BodyMeasurement[] }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-border px-6 py-4">
        <h3 className="text-sm font-semibold text-text-strong">Histórico de avaliações</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-left text-caption font-semibold text-text-muted">
              <th className="px-6 py-3">Data</th>
              {COLUMNS.map((column) => (
                <th key={column} className="px-4 py-3 text-right">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {measurements.map((m) => (
              <MeasurementRow key={m.id} measurement={m} />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
