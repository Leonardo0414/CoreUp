import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type CardVariant = 'default' | 'selected' | 'muted' | 'raised'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant
  padding?: 'none' | 'md' | 'lg'
}

const variantClasses: Record<CardVariant, string> = {
  default: 'rounded-lg border-border bg-surface shadow-card',
  raised: 'rounded-xl border-border bg-surface shadow-raised',
  selected: 'rounded-lg border-primary-500 bg-primary-50 shadow-card',
  muted: 'rounded-lg border-primary-100 bg-primary-50 shadow-card',
}

const paddingClasses = { none: '', md: 'p-6', lg: 'p-12' }

export function Card({ variant = 'default', padding = 'md', className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'border',
        variantClasses[variant],
        paddingClasses[padding],
        className,
      )}
      {...props}
    />
  )
}
