import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { formatWeekRange } from '../../lib/format'
import type { WeekSummary } from '../../types/api'

type SummaryLineProps = { count: number; children: ReactNode }

function SummaryLine({ count, children }: SummaryLineProps) {
  return (
    <li className="text-sm text-text">
      <span className="font-bold text-text-strong">{count}</span> {children}
    </li>
  )
}

type WeekSummaryCardProps = {
  weekStart: Date
  summary: WeekSummary | undefined
}

export function WeekSummaryCard({ weekStart, summary }: WeekSummaryCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-bold text-text-strong">Resumo da semana</h2>
        <button
          type="button"
          className="flex items-center gap-1 text-xs text-text-muted hover:text-text"
        >
          {formatWeekRange(weekStart)}
          <ChevronDown size={14} />
        </button>
      </div>

      {summary ? (
        <>
          <div className="flex justify-center">
            <ProgressRing
              value={summary.completed_percent}
              display={`${summary.completed_percent}%`}
              label="Percentual da semana planejada concluído"
              caption="da semana planejada"
              size={120}
              strokeWidth={14}
            />
          </div>

          <ul className="flex flex-col gap-2">
            <SummaryLine count={summary.workouts.count}>
              {summary.workouts.count === 1 ? 'treino' : 'treinos'}
              {summary.workouts.letters.length > 0 && <> ({summary.workouts.letters.join('/')})</>}
            </SummaryLine>
            <SummaryLine count={summary.cardio_sessions}>
              {summary.cardio_sessions === 1 ? 'sessão' : 'sessões'} de cardio
            </SummaryLine>
            <SummaryLine count={summary.diet_days}>
              {summary.diet_days === 1 ? 'dia' : 'dias'} de dieta
            </SummaryLine>
            <SummaryLine count={summary.rest_days}>
              {summary.rest_days === 1 ? 'dia' : 'dia(s)'} de descanso
            </SummaryLine>
          </ul>
        </>
      ) : (
        <p className="text-sm text-text-muted">Sem dados para esta semana.</p>
      )}
    </Card>
  )
}
