import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { focusRing, type IconComponent } from './styles'

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'icon'
type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconComponent
  loading?: boolean
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-linear-to-r from-primary-500 to-primary-600 text-surface shadow-button hover:from-primary-600 hover:to-primary-700 active:to-primary-700',
  outline: 'border border-primary-300 bg-surface text-primary-600 hover:bg-primary-50',
  ghost: 'text-text hover:bg-surface-muted',
  icon: 'border border-border bg-surface text-text-muted hover:bg-surface-muted hover:text-text',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 gap-2 px-3 text-sm',
  md: 'h-11 gap-2 px-5 text-body',
  lg: 'h-15 gap-3 px-6 text-button-lg',
}

const iconOnlySizeClasses: Record<ButtonSize, string> = {
  sm: 'size-9',
  md: 'size-11',
  lg: 'size-15',
}

const iconSizes: Record<ButtonSize, number> = { sm: 16, md: 18, lg: 22 }

export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  fullWidth = false,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  const iconOnly = variant === 'icon'

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md font-semibold transition',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none',
        focusRing,
        variantClasses[variant],
        iconOnly ? iconOnlySizeClasses[size] : sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <LoaderCircle size={iconSizes[size]} className="animate-spin" aria-hidden />
      ) : (
        Icon && <Icon size={iconSizes[size]} aria-hidden />
      )}
      {children}
    </button>
  )
}
