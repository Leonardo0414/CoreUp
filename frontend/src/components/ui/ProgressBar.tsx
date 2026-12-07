import { cn } from '../../lib/cn'

type ProgressBarProps = {
  value: number
  label: string
  size?: 'sm' | 'md'
  caption?: string
  className?: string
}

export function ProgressBar({ value, label, size = 'md', caption, className }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn('flex-1 overflow-hidden rounded-full bg-track', size === 'sm' ? 'h-1.5' : 'h-2.5')}
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-primary-600 to-primary-400"
          style={{ width: `${clamped}%` }}
        />
      </div>
      {caption && <span className="shrink-0 text-caption text-text-muted">{caption}</span>}
    </div>
  )
}
