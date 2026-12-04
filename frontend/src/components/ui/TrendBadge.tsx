import { ArrowDown, ArrowUp, Check } from 'lucide-react'
import { cn } from '../../lib/cn'

export type TrendDirection = 'up' | 'down' | 'neutral' | 'check'

type TrendBadgeProps = {
  direction: TrendDirection
  value: string
  label?: string
  className?: string
}

const icons = { up: ArrowUp, down: ArrowDown, check: Check, neutral: null }

export function TrendBadge({ direction, value, label, className }: TrendBadgeProps) {
  const Icon = icons[direction]
  const positive = direction !== 'neutral'

  return (
    <span
      className={cn(
        'inline-flex h-7 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-caption font-medium',
        positive ? 'bg-success-50 text-success-600' : 'bg-surface-muted text-text-muted',
        className,
      )}
    >
      {Icon && <Icon size={16} strokeWidth={2.25} aria-hidden />}
      <span className="font-semibold">{value}</span>
      {label && <span className={positive ? 'text-text' : undefined}>{label}</span>}
    </span>
  )
}
