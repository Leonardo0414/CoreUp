import { cn } from '../../lib/cn'
import { Card } from './Card'
import { IconTile } from './IconTile'
import { ProgressBar } from './ProgressBar'
import type { IconComponent, Tone } from './styles'
import { type TrendDirection, TrendBadge } from './TrendBadge'

type StatCardProps = {
  icon: IconComponent
  tone?: Tone
  label: string
  value: string
  progress?: { value: number; caption: string }
  trend?: { direction: TrendDirection; value: string; label?: string }
  className?: string
}

export function StatCard({ icon, tone = 'primary', label, value, progress, trend, className }: StatCardProps) {
  return (
    <Card className={cn('flex flex-col gap-4', className)}>
      <div className="flex items-center gap-5">
        <IconTile icon={icon} tone={tone} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-text">{label}</p>
          <p className="whitespace-nowrap text-stat font-bold text-text-strong tabular-nums">{value}</p>
        </div>
      </div>
      {progress && <ProgressBar value={progress.value} label={label} caption={progress.caption} />}
      {trend && <TrendBadge {...trend} className="self-end" />}
    </Card>
  )
}
