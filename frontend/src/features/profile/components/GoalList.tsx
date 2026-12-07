import type { Goal } from '../../../types/api'
import { GoalItem } from './GoalItem'

/** Lista de metas com estado vazio. */
export function GoalList({ goals }: { goals: Goal[] }) {
  if (goals.length === 0) {
    return <p className="py-4 text-center text-sm text-text-muted">Nenhuma meta cadastrada.</p>
  }
  return (
    <div>
      {goals.map((goal) => (
        <GoalItem key={goal.id} goal={goal} />
      ))}
    </div>
  )
}
