import { cn } from '../../lib/cn'
import { type Tone, toneClasses, type IconComponent } from './styles'

type IconTileSize = 40 | 48 | 56 | 72

type IconTileProps = {
  icon: IconComponent
  tone?: Tone
  size?: IconTileSize
  className?: string
}

const sizeClasses: Record<IconTileSize, string> = { 40: 'size-10', 48: 'size-12', 56: 'size-14', 72: 'size-18' }
const iconSizes: Record<IconTileSize, number> = { 40: 20, 48: 24, 56: 28, 72: 36 }

export function IconTile({ icon: Icon, tone = 'primary', size = 56, className }: IconTileProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md',
        toneClasses[tone],
        sizeClasses[size],
        className,
      )}
      aria-hidden
    >
      <Icon size={iconSizes[size]} strokeWidth={1.75} />
    </span>
  )
}
