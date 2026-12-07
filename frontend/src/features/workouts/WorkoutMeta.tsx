import { Clock, Layers } from 'lucide-react'
import { formatEstimatedMinutes, formatExercisesCount } from './format'

type WorkoutMetaProps = { exercisesCount: number; minutes: number }

export function WorkoutMeta({ exercisesCount, minutes }: WorkoutMetaProps) {
  return (
    <p className="flex items-center gap-3 text-caption text-text-muted">
      <span className="flex items-center gap-1.5">
        <Layers size={16} aria-hidden />
        {formatExercisesCount(exercisesCount)}
      </span>
      <span className="h-3 w-px bg-border" aria-hidden />
      <span className="flex items-center gap-1.5">
        <Clock size={16} aria-hidden />
        {formatEstimatedMinutes(minutes)}
      </span>
    </p>
  )
}
