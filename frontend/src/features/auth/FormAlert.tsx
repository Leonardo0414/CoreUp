import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export function FormAlert({ tone = 'error', children }: { tone?: 'error' | 'success'; children: ReactNode }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-md px-4 py-3 text-body',
        tone === 'error' ? 'bg-danger-50 text-danger-600' : 'bg-success-50 text-success-600',
      )}
    >
      {children}
    </p>
  )
}
