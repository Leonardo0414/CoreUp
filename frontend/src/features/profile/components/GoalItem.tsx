import { Infinity as InfinityIcon, Star, Target } from 'lucide-react'
import { Badge } from '../../../components/ui/Badge'
import { formatDateLong } from '../../../lib/format'
import type { Goal } from '../../../types/api'
import { GOAL_TYPE_LABELS } from '../labels'

export function GoalItem({ goal }: { goal: Goal }) {
  const hasLabel = goal.is_primary || Boolean(goal.due_date) || goal.is_continuous

  return (
    <div className="flex items-start gap-3 border-b border-border py-3 last:border-b-0">
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-500">
        {goal.type === 'custom' ? <Star size={16} aria-hidden /> : <Target size={16} aria-hidden />}
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <span className="text-sm font-medium text-text-strong">{goal.title}</span>
        <div className="flex flex-wrap gap-1.5">
          {goal.is_primary && <Badge variant="primary">☆ Meta principal</Badge>}
          {goal.due_date && <Badge variant="warning">Até {formatDateLong(goal.due_date)}</Badge>}
          {goal.is_continuous && (
            <Badge variant="success">
              <InfinityIcon size={12} className="mr-1" aria-hidden />
              Contínuo
            </Badge>
          )}
          {!hasLabel && <Badge variant="neutral">{GOAL_TYPE_LABELS[goal.type]}</Badge>}
        </div>
      </div>
    </div>
  )
}
