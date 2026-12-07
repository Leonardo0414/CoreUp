import { useId } from 'react'
import { cn } from '../../lib/cn'

type ProgressRingProps = {
  value: number
  label: string
  display: string
  unit?: string
  caption?: string
  size?: number
  strokeWidth?: number
  className?: string
}

export function ProgressRing({
  value,
  label,
  display,
  unit,
  caption,
  size = 176,
  strokeWidth = 24,
  className,
}: ProgressRingProps) {
  const gradientId = useId()
  const clamped = Math.min(100, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const center = size / 2

  return (
    <div
      role="img"
      aria-label={label}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary-600)" />
            <stop offset="100%" stopColor="var(--color-primary-400)" />
          </linearGradient>
        </defs>
        <circle cx={center} cy={center} r={radius} fill="none" strokeWidth={strokeWidth} className="stroke-track" />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-hidden>
        <span className="text-3xl font-extrabold text-text-strong tabular-nums">{display}</span>
        {unit && <span className="text-xl font-bold text-text-strong">{unit}</span>}
        {caption && <span className="max-w-24 text-body leading-tight text-text-muted">{caption}</span>}
      </div>
    </div>
  )
}
