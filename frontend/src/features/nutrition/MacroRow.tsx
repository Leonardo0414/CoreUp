import { formatNumber, formatPercent } from '../../lib/format'

type MacroRowProps = {
  name: string
  grams: number
  percent: number
  color: string
}

export function MacroRow({ name, grams, percent, color }: MacroRowProps) {
  const clamped = Math.min(100, Math.max(0, percent))

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-item font-medium text-text-strong">{name}</span>
        <span className="text-caption text-text-muted">
          {formatNumber(grams)} g ({formatPercent(percent)})
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={name}
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-full bg-track"
      >
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}
