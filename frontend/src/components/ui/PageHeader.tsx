import type { IconComponent } from './styles'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { IconTile } from './IconTile'

type PageHeaderProps = {
  title: string
  subtitle?: string
  icon?: IconComponent
  titleAddon?: ReactNode
  back?: ReactNode
  action?: ReactNode
  className?: string
}

export function PageHeader({ title, subtitle, icon, titleAddon, back, action, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-4', className)}>
      {back}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {icon && <IconTile icon={icon} />}
          <div>
            <h1 className="flex items-center gap-3 text-h1 font-extrabold text-text-strong">
              {title}
              {titleAddon}
            </h1>
            {subtitle && <p className="mt-1 text-subtitle text-text-muted">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
    </header>
  )
}
