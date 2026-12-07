import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { formatKcal } from '../../lib/format'
import type { Meal } from '../../types/api'
import { mealTypeLabels } from './mealTypes'

type MealListProps = {
  meals: Meal[]
  totalCalories: number
}

export function MealList({ meals, totalCalories }: MealListProps) {
  return (
    <Card className="col-span-12 flex flex-col gap-4 lg:col-span-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-h2 font-bold text-text-strong">Refeições do dia</h2>
        <Badge variant="primary">Total: {formatKcal(totalCalories)}</Badge>
      </div>

      {meals.length === 0 ? (
        <p className="py-8 text-center text-body text-text-muted">
          Nenhuma refeição registrada hoje.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {meals.map((meal) => (
            <MealItem key={meal.id} meal={meal} />
          ))}
        </ul>
      )}
    </Card>
  )
}

function MealItem({ meal }: { meal: Meal }) {
  const label = mealTypeLabels[meal.type]

  return (
    <li className="flex items-center gap-3 rounded-lg border border-border p-3">
      {meal.image_url && (
        <img src={meal.image_url} alt={label} className="size-12 shrink-0 rounded-md object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-item font-semibold text-text-strong">
          {label}
          {meal.description && (
            <span className="ml-1 font-normal text-text-muted">— {meal.description}</span>
          )}
        </p>
        <p className="text-caption text-text-muted">{meal.eaten_at.slice(0, 5)}</p>
      </div>
      <span className="shrink-0 text-item font-semibold text-text-strong">
        {formatKcal(meal.calories)}
      </span>
    </li>
  )
}
