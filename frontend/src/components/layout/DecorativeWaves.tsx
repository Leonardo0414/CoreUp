import { cn } from '../../lib/cn'

type DecorativeWavesProps = { position: 'top-right' | 'bottom-left'; className?: string }

export function DecorativeWaves({ position, className }: DecorativeWavesProps) {
  const topRight = position === 'top-right'

  return (
    <svg
      className={cn('pointer-events-none absolute', topRight ? 'top-0 right-0 h-48 w-2/3' : 'bottom-0 left-0 h-80 w-full', className)}
      viewBox="0 0 600 200"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={`wave-${position}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-primary-100)" stopOpacity="0.15" />
          <stop offset="100%" stopColor="var(--color-primary-300)" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {topRight ? (
        <>
          <path d="M120 0C260 70 420 110 600 130V0Z" fill={`url(#wave-${position})`} />
          <path d="M330 0C420 40 500 60 600 70V0Z" fill="var(--color-primary-200)" fillOpacity="0.35" />
        </>
      ) : (
        <>
          <path d="M0 40C200 90 420 150 600 200H0Z" fill={`url(#wave-${position})`} />
          <path d="M0 120C200 140 380 170 520 200H0Z" fill="var(--color-primary-200)" fillOpacity="0.4" />
        </>
      )}
    </svg>
  )
}
