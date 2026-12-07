import type { IconComponent } from './styles'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type BadgeVariant = 'primary' | 'neutral' | 'success' | 'warning' | 'tag-group'

type BadgeProps = {
  variant?: BadgeVariant
  icon?: IconComponent
  size?: 'sm' | 'md'
  className?: string
  children: ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: 'bg-primary-50 text-primary-600 font-semibold',
  neutral: 'bg-surface-muted text-text font-medium',
  success: 'bg-success-50 text-success-600 font-medium',
  warning: 'bg-warning-50 text-text-strong font-semibold',
  'tag-group': 'bg-primary-100 text-primary-700 font-semibold',
}

const iconClasses: Record<BadgeVariant, string> = {
  primary: 'text-primary-500',
  neutral: 'text-text-muted',
  success: 'text-success-500',
  warning: 'text-warning-500',
  'tag-group': 'text-primary-600',
}

const sizeClasses = {
  sm: 'h-7 gap-1 px-3 text-caption',
  md: 'h-10 gap-2 px-4 text-item',
}

export function Badge({ variant = 'neutral', icon: Icon, size = 'sm', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    >
      {Icon && <Icon size={size === 'sm' ? 16 : 20} className={iconClasses[variant]} aria-hidden />}
      {children}
    </span>
  )
}
