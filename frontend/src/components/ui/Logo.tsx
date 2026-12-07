import { useId } from 'react'
import { cn } from '../../lib/cn'

type LogoProps = { size?: 'md' | 'lg'; className?: string }

export function Logo({ size = 'md', className }: LogoProps) {
  const gradientId = useId()
  const markSize = size === 'lg' ? 52 : 44

  return (
    <span className={cn('inline-flex items-center gap-3 font-bold text-text-strong', className)}>
      <svg width={markSize} height={markSize} viewBox="0 0 48 48" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-primary-400)" />
            <stop offset="100%" stopColor="var(--color-primary-600)" />
          </linearGradient>
        </defs>
        <path
          d="M38 10C34 6.5 29.5 5 24 5 13.5 5 5 13.5 5 24s8.5 19 19 19c5.5 0 10-1.5 14-5l-6-7c-2.5 2-5 3-8 3-6 0-10.5-4.5-10.5-10S18 14 24 14c3 0 5.5 1 8 3l6-7Z"
          fill={`url(#${gradientId})`}
        />
      </svg>
      <span className={size === 'lg' ? 'text-logo' : 'text-3xl'}>CoreUp</span>
    </span>
  )
}
