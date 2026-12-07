import { Activity, Calculator, Dumbbell, Ruler, Scale } from 'lucide-react'
import { StatCard } from '../../components/ui/StatCard'
import type { EvolutionOverview } from '../../types/api'
import { buildTrend, formatMeasure, type PositiveDirection } from './utils'

type EvolutionStatsProps = {
  overview: EvolutionOverview | undefined
  weightPositive: PositiveDirection
}

export function EvolutionStats({ overview, weightPositive }: EvolutionStatsProps) {
  const current = overview?.current
  const changes = overview?.changes

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      <StatCard
        icon={Scale}
        label="Peso atual"
        value={formatMeasure(current?.weight_kg, 'kg')}
        trend={buildTrend(changes?.weight_kg, 'kg', weightPositive)}
      />
      <StatCard
        icon={Ruler}
        label="Cintura"
        value={formatMeasure(current?.waist_cm, 'cm')}
        trend={buildTrend(changes?.waist_cm, 'cm', 'down')}
      />
      <StatCard
        icon={Dumbbell}
        label="Braço"
        value={formatMeasure(current?.arm_cm, 'cm')}
        trend={buildTrend(changes?.arm_cm, 'cm', 'up')}
      />
      <StatCard
        icon={Activity}
        label="Coxa"
        value={formatMeasure(current?.thigh_cm, 'cm')}
        trend={buildTrend(changes?.thigh_cm, 'cm', 'down')}
      />
      <StatCard
        icon={Calculator}
        label="IMC"
        value={formatMeasure(current?.bmi)}
        trend={buildTrend(changes?.bmi, '', 'down')}
      />
    </div>
  )
}
