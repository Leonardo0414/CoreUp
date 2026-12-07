import type { ReactNode } from 'react'
import { Flame, TrendingUp, Utensils, type LucideIcon } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { TrendBadge } from '../../components/ui/TrendBadge'
import { formatNumber, formatSigned } from '../../lib/format'
import type { Dashboard } from './types'

type HighlightItemProps = {
  icon: LucideIcon
  iconBg: string
  iconColor: string
  title: string
  description: string
  badge: ReactNode
}

function HighlightItem({ icon: Icon, iconBg, iconColor, title, description, badge }: HighlightItemProps) {
  return (
    <li className="flex items-start gap-3">
      <div className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
        <Icon size={18} className={iconColor} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-item font-semibold text-text-strong">{title}</p>
        <p className="text-caption text-text-muted">{description}</p>
        {badge}
      </div>
    </li>
  )
}

export function EvolutionHighlightsCard({ highlights }: { highlights: Dashboard['highlights'] }) {
  return (
    <Card className="col-span-5 flex flex-col gap-4">
      <h2 className="text-h2 font-bold text-text-strong">Destaques da sua evolução</h2>

      <ul className="flex flex-col gap-4">
        <HighlightItem
          icon={Flame}
          iconBg="bg-warning-50"
          iconColor="text-warning-500"
          title="Constância em alta"
          description={`${highlights.streak_days} dias seguidos treinando`}
          badge={
            <TrendBadge
              direction="up"
              value={formatSigned(highlights.streak_change_days)}
              label="dias"
              className="self-start"
            />
          }
        />
        <HighlightItem
          icon={TrendingUp}
          iconBg="bg-primary-50"
          iconColor="text-primary-500"
          title="Evolução positiva"
          description={`+${highlights.performance_change_percent}% no seu desempenho nos treinos`}
          badge={
            <TrendBadge
              direction="up"
              value={formatSigned(highlights.performance_change_percent, 0, '%')}
              className="self-start"
            />
          }
        />
        <HighlightItem
          icon={Utensils}
          iconBg="bg-success-50"
          iconColor="text-success-500"
          title="Alimentação equilibrada"
          description={`Média de ${formatNumber(highlights.average_daily_calories)} kcal/dia registrada`}
          badge={
            highlights.calories_on_target ? (
              <TrendBadge direction="check" value="Na meta" className="self-start" />
            ) : (
              <TrendBadge direction="down" value="Fora da meta" className="self-start" />
            )
          }
        />
      </ul>
    </Card>
  )
}
