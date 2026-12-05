import { Dumbbell, Flame, TrendingUp, Zap } from 'lucide-react'
import { StatCard } from '../../components/ui/StatCard'
import { formatNumber, formatPercent, formatSigned } from '../../lib/format'
import type { Dashboard } from './types'

type DashboardStatsProps = {
  stats: Dashboard['stats']
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const { weekly_workouts, average_daily_calories, monthly_evolution, streak } = stats
  const monthlyChange = formatSigned(monthly_evolution.change_percent, 0, '%')

  return (
    <div className="grid grid-cols-4 gap-4">
      <StatCard
        icon={Dumbbell}
        tone="primary"
        label="Treinos na semana"
        value={`${weekly_workouts.completed} / ${weekly_workouts.goal}`}
        progress={{
          value: weekly_workouts.percent,
          caption: `${formatPercent(weekly_workouts.percent)} da meta`,
        }}
      />
      <StatCard
        icon={Flame}
        tone="cardio"
        label="Kcal média diária"
        value={`${formatNumber(average_daily_calories.value)} kcal`}
        trend={{
          direction: 'up',
          value: formatSigned(average_daily_calories.change_percent, 0, '%'),
          label: 'vs. semana anterior',
        }}
      />
      <StatCard
        icon={TrendingUp}
        tone="success"
        label="Evolução do mês"
        value={monthlyChange}
        trend={{ direction: 'up', value: monthlyChange, label: 'no peso corporal' }}
      />
      <StatCard
        icon={Zap}
        tone="primary"
        label="Dias de constância"
        value={`${streak.days} dias`}
        trend={{
          direction: 'up',
          value: formatSigned(streak.change_days),
          label: 'dias vs. mês anterior',
        }}
      />
    </div>
  )
}
