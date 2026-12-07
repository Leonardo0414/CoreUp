import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { focusRing } from '../../components/ui/styles'
import { cn } from '../../lib/cn'

export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={cn('rounded-sm font-bold text-primary-500 hover:underline', focusRing)}>
      {children}
    </Link>
  )
}
