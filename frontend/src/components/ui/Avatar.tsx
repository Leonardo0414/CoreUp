import { cn } from '../../lib/cn'

type AvatarProps = {
  name: string
  src?: string | null
  size?: 40 | 48 | 144
  className?: string
}

const sizeClasses = { 40: 'size-10 text-sm', 48: 'size-12 text-base', 144: 'size-36 text-4xl border-4 border-surface' }

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

export function Avatar({ name, src, size = 48, className }: AvatarProps) {
  const classes = cn('inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full', sizeClasses[size], className)

  if (src) return <img src={src} alt="" className={cn(classes, 'object-cover')} />

  return (
    <span className={cn(classes, 'bg-primary-100 font-bold text-primary-600')} aria-hidden>
      {initials(name)}
    </span>
  )
}
