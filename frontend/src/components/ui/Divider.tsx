import { cn } from '../../lib/cn'

type DividerProps = {
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

export function Divider({ orientation = 'horizontal', className }: DividerProps) {
  if (orientation === 'vertical') {
    return <div role="separator" aria-orientation="vertical" className={cn('w-px self-stretch bg-border', className)} />
  }

  return <hr className={cn('border-0 border-t border-border', className)} />
}
