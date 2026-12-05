import { Card } from '../../components/ui/Card'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { formatNumber } from '../../lib/format'
import type { NutritionSummary } from '../../types/api'
import { MacroRow } from './MacroRow'

type NutritionSummaryCardProps = {
  summary: NutritionSummary | undefined
}

export function NutritionSummaryCard({ summary }: NutritionSummaryCardProps) {
  const macros = [
    { name: 'Proteínas', data: summary?.macros.protein, color: '#f59e0b' },
    { name: 'Carboidratos', data: summary?.macros.carbs, color: '#3b82f6' },
    { name: 'Gorduras', data: summary?.macros.fat, color: '#10b981' },
  ]

  return (
    <Card className="col-span-12 flex flex-col gap-6 lg:col-span-7">
      <h2 className="text-h2 font-bold text-text-strong">Resumo da alimentação de hoje</h2>
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <ProgressRing
          value={summary?.goal_percent ?? 0}
          label="Calorias consumidas hoje"
          display={formatNumber(summary?.calories_consumed ?? 0)}
          unit="kcal"
          caption="total do dia"
          size={160}
        />
        <div className="flex-1 w-full">
          <h3 className="mb-4 text-item font-semibold text-text-strong">
            Distribuição de macronutrientes
          </h3>
          <div className="flex flex-col gap-4">
            {macros.map(({ name, data, color }) => (
              <MacroRow
                key={name}
                name={name}
                grams={data?.grams ?? 0}
                percent={data?.percent ?? 0}
                color={color}
              />
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
