import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import type { Goal } from '../../../types/api'
import { GoalList } from './GoalList'

export function MainGoalsCard({ goals }: { goals: Goal[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-text-strong">Metas principais</h3>
          <p className="text-sm text-text-muted">Seus objetivos de curto e longo prazo na CoreUp.</p>
        </div>
        <Button variant="outline" size="sm" disabled>
          Editar metas
        </Button>
      </div>
      <GoalList goals={goals.slice(0, 3)} />
    </Card>
  )
}
