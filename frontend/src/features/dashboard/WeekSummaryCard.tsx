import { Card } from '../../components/ui/Card'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { formatDuration, formatKcal, formatPercent } from '../../lib/format'
import type { Dashboard } from './types'

function SummaryItem({ value, text }: { value: string | number; text: string }) {
  return (
    <li>
      <strong className="font-bold text-text-strong">{value}</strong> {text}
    </li>
  )
}

export function WeekSummaryCard({ summary }: { summary: Dashboard['week_summary'] }) {
  return (
    <Card className="col-span-7 flex flex-col gap-6">
      <h2 className="text-h2 font-bold text-text-strong">Resumo da semana</h2>
      <div className="flex items-center gap-6">
        <ProgressRing
          size={140}
          strokeWidth={16}
          value={summary.percent}
          display={formatPercent(summary.percent)}
          label={`${summary.percent}% da meta semanal`}
          caption="da meta semanal"
        />
        <ul className="flex flex-col gap-3 text-body text-text">
          <SummaryItem value={summary.workouts_completed} text="treinos realizados" />
          <SummaryItem value={summary.workouts_planned} text="treinos planejados" />
          <SummaryItem value={formatDuration(summary.training_minutes)} text="de treino" />
          <SummaryItem value={`≈ ${formatKcal(summary.calories_consumed)}`} text="gastas" />
        </ul>
      </div>
    </Card>
  )
}
