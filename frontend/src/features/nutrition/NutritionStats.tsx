import { Flame, Target, TrendingUp } from 'lucide-react'
import { StatCard } from '../../components/ui/StatCard'
import { formatKcal, formatPercent, formatSigned } from '../../lib/format'
import type { NutritionSummary } from '../../types/api'

type NutritionStatsProps = {
  summary: NutritionSummary | undefined
}

export function NutritionStats({ summary }: NutritionStatsProps) {
  const trendDirection = (summary?.goal_percent_change_pp ?? 0) >= 0 ? 'up' : 'down'

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        icon={Flame}
        tone="primary"
        label="Consumidas hoje"
        value={formatKcal(summary?.calories_consumed ?? 0)}
        progress={
          summary
            ? {
                value: summary.goal_percent,
                caption: `${formatPercent(summary.goal_percent)} da meta`,
              }
            : undefined
        }
      />
      <StatCard
        icon={Target}
        tone="primary"
        label="Meta diária"
        value={formatKcal(summary?.calorie_goal ?? 0)}
      />
      <StatCard
        icon={TrendingUp}
        tone="primary"
        label="% da meta"
        value={formatPercent(summary?.goal_percent ?? 0)}
        trend={
          summary
            ? {
                direction: trendDirection,
                value: `${formatSigned(summary.goal_percent_change_pp, 1)} pp`,
                label: 'vs. ontem',
              }
            : undefined
        }
      />
    </div>
  )
}
