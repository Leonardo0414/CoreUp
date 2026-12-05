import type { ComponentType, ReactNode } from 'react'
import { Activity, Dumbbell, Ruler, Scale, TrendingDown, TrendingUp } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { formatNumber, formatSigned } from '../../lib/format'
import type { ChangeValue, EvolutionOverview } from '../../types/api'
import { EMPTY_VALUE } from './utils'

type HighlightItemProps = {
  icon: ComponentType<{ size?: number; className?: string }>
  title: string
  description: string
  value: ReactNode
}

function HighlightItem({ icon: Icon, title, description, value }: HighlightItemProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text-strong">{title}</p>
        <p className="text-caption text-text-muted">{description}</p>
      </div>
      <div className="shrink-0 text-sm font-semibold text-text-strong">{value}</div>
    </div>
  )
}

function formatChange(change: ChangeValue | null | undefined, unit: string): string {
  return change != null ? formatSigned(change.absolute, 1, unit) : EMPTY_VALUE
}

export function PeriodSummary({ overview }: { overview: EvolutionOverview | undefined }) {
  const changes = overview?.changes
  const performance = overview?.performance_change_percent

  return (
    <Card className="flex flex-col gap-5">
      <h3 className="text-sm font-semibold text-text-strong">Resumo do período</h3>
      <HighlightItem
        icon={Scale}
        title="Variação de peso"
        description="Comparado ao início do período"
        value={formatChange(changes?.weight_kg, 'kg')}
      />
      <HighlightItem
        icon={Ruler}
        title="Redução cintura"
        description="Medida da cintura"
        value={formatChange(changes?.waist_cm, 'cm')}
      />
      <HighlightItem
        icon={Dumbbell}
        title="Ganho braço"
        description="Circunferência do braço"
        value={formatChange(changes?.arm_cm, 'cm')}
      />
      <HighlightItem
        icon={Activity}
        title="Frequência média"
        description="Treinos por semana"
        value={
          overview != null
            ? `${formatNumber(overview.average_weekly_workouts, 1)}x/sem`
            : EMPTY_VALUE
        }
      />
      <HighlightItem
        icon={performance != null && performance >= 0 ? TrendingUp : TrendingDown}
        title="Evolução desempenho"
        description="Volume de treino vs. início"
        value={performance != null ? formatSigned(performance, 1, '%') : EMPTY_VALUE}
      />
    </Card>
  )
}
