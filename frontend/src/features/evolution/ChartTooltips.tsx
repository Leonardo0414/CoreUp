import { formatDateShort, formatNumber } from '../../lib/format'

const tooltipClass =
  'rounded-lg border border-border bg-surface px-3 py-2 shadow-raised text-caption'

type WeightTooltipProps = {
  active?: boolean
  payload?: Array<{ value: number; payload: { date: string } }>
}

export function WeightTooltip({ active, payload }: WeightTooltipProps) {
  if (!active || !payload?.length) return null
  const point = payload[0]
  return (
    <div className={tooltipClass}>
      <p className="font-medium text-text-strong">{formatNumber(point.value, 1)} kg</p>
      <p className="text-text-muted">{formatDateShort(point.payload.date)}</p>
    </div>
  )
}

type FrequencyTooltipProps = {
  active?: boolean
  payload?: Array<{ value: number }>
}

export function FrequencyTooltip({ active, payload }: FrequencyTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className={tooltipClass}>
      <p className="font-medium text-text-strong">{payload[0].value} treino(s)</p>
    </div>
  )
}

type PerformanceTooltipProps = {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: string
}

export function PerformanceTooltip({ active, payload, label }: PerformanceTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className={`${tooltipClass} space-y-1`}>
      {label && <p className="font-semibold text-text-strong">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {formatNumber(p.value, 0)}
        </p>
      ))}
    </div>
  )
}
