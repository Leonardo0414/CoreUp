import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { IconTile } from '../../components/ui/IconTile'
import { focusRing } from '../../components/ui/styles'
import { WorkoutIcon } from '../../components/ui/WorkoutIcon'
import { cn } from '../../lib/cn'
import type { WorkoutSummary } from '../../types/api'
import { WorkoutMeta } from './WorkoutMeta'

type WorkoutCardProps = { workout: WorkoutSummary; selected: boolean }

export function WorkoutCard({ workout, selected }: WorkoutCardProps) {
  return (
    <Link
      to={`/treinos/${workout.id}`}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'flex items-center gap-5 rounded-lg border p-6 shadow-card transition',
        selected ? 'border-primary-500 bg-primary-50' : 'border-border bg-surface hover:bg-surface-muted',
        focusRing,
      )}
    >
      <IconTile icon={WorkoutIcon} />
      <div className="min-w-0 flex-1">
        <h2 className="text-lead font-bold text-text-strong">Treino {workout.letter}</h2>
        <p className="mb-2 text-item text-text">{workout.name}</p>
        <WorkoutMeta exercisesCount={workout.exercises_count} minutes={workout.estimated_minutes} />
      </div>
      <ChevronRight size={22} className="text-text-muted" aria-hidden />
    </Link>
  )
}
