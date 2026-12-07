import type { TrendDirection } from '../../components/ui/TrendBadge'
import { formatNumber, formatSigned } from '../../lib/format'
import type { ChangeValue } from '../../types/api'

/** Sentido considerado positivo para a métrica: aumentar ('up') ou diminuir ('down'). */
export type PositiveDirection = 'up' | 'down'

export const EMPTY_VALUE = '—'

/** Seta de tendência: sucesso (mudança no sentido positivo) = 'up'. */
export function trendDirection(change: ChangeValue, positive: PositiveDirection): TrendDirection {
  if (change.absolute === 0) return 'neutral'
  const increased = change.absolute > 0
  if (positive === 'up') return increased ? 'up' : 'down'
  return increased ? 'down' : 'up'
}

function trendValue(change: ChangeValue, unit: string): string {
  return `${formatSigned(change.absolute, 1, unit)} (${formatSigned(change.percent, 1)}%)`
}

export function buildTrend(
  change: ChangeValue | null | undefined,
  unit: string,
  positive: PositiveDirection,
) {
  if (!change) return undefined
  return {
    direction: trendDirection(change, positive),
    value: trendValue(change, unit),
    label: 'vs. início',
  }
}

/** Número com 1 casa e unidade opcional, ou "—" quando ausente. */
export function formatMeasure(value: number | null | undefined, unit = ''): string {
  if (value == null) return EMPTY_VALUE
  return unit ? `${formatNumber(value, 1)} ${unit}` : formatNumber(value, 1)
}

/** "2026-12-05" → "5/12" (eixo do gráfico de peso). */
export function formatAxisDayMonth(iso: string): string {
  const day = parseInt(iso.slice(8, 10), 10)
  const month = parseInt(iso.slice(5, 7), 10)
  const d = new Date(parseInt(iso.slice(0, 4), 10), month - 1, day)
  return `${d.getDate()}/${d.getMonth() + 1}`
}
