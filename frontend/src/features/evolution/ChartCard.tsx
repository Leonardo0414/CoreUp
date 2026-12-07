import type { ReactNode } from 'react'
import { Card } from '../../components/ui/Card'

type ChartCardProps = {
  title: string
  periodLabel: string
  children: ReactNode
}

export function ChartCard({ title, periodLabel, children }: ChartCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-text-strong">{title}</h3>
        <span className="rounded-full border border-border px-3 py-1 text-caption text-text-muted">
          {periodLabel}
        </span>
      </div>
      <div className="h-40">{children}</div>
    </Card>
  )
}
