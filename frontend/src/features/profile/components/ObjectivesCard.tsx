import { Card } from '../../../components/ui/Card'
import type { Goal } from '../../../types/api'
import { GoalList } from './GoalList'

export function ObjectivesCard({ goals }: { goals: Goal[] }) {
  return (
    <Card>
      <div className="mb-4">
        <h3 className="font-semibold text-text-strong">Objetivos</h3>
        <p className="text-sm text-text-muted">Todas as suas metas cadastradas na CoreUp.</p>
      </div>
      <GoalList goals={goals} />
    </Card>
  )
}
