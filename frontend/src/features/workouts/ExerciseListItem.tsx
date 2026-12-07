import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { focusRing } from '../../components/ui/styles'
import { cn } from '../../lib/cn'
import type { WorkoutExercise } from '../../types/api'
import { FallbackImage } from './FallbackImage'
import { formatReps, formatRest, formatSets } from './format'

type ExerciseListItemProps = { item: WorkoutExercise; workoutId: number }

export function ExerciseListItem({ item, workoutId }: ExerciseListItemProps) {
  return (
    <li>
      <Link
        to={`/exercicios/${item.exercise.id}?workout_id=${workoutId}`}
        className={cn(
          'flex items-center gap-6 rounded-md border border-border bg-surface p-1 pr-5 transition hover:bg-surface-muted',
          focusRing,
        )}
      >
        <FallbackImage src={item.exercise.thumbnail_url} iconSize={28} className="h-14 w-30 rounded-sm" />
        <div className="min-w-0 flex-1">
          <h4 className="text-item font-bold text-text-strong">{item.exercise.name}</h4>
          <p className="text-caption text-text-muted">
            {[formatSets(item.sets), formatReps(item), formatRest(item.rest_seconds)].join('  •  ')}
          </p>
        </div>
        <ChevronRight size={20} className="text-text-muted" aria-hidden />
      </Link>
    </li>
  )
}
