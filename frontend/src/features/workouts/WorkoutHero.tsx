import { Clock, Layers } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { WorkoutIcon } from '../../components/ui/WorkoutIcon'
import type { IconComponent } from '../../components/ui/styles'
import type { WorkoutDetail } from '../../types/api'
import { FallbackImage } from './FallbackImage'
import { formatEstimatedMinutes, formatExercisesCount } from './format'

function HeroMetric({ icon: Icon, label }: { icon: IconComponent; label: string }) {
  return (
    <span className="flex items-center gap-2 rounded-md border border-border bg-surface px-5 py-3 text-item font-semibold text-text-strong shadow-xs">
      <Icon size={22} className="text-primary-500" aria-hidden />
      {label}
    </span>
  )
}

export function WorkoutHero({ workout }: { workout: WorkoutDetail }) {
  return (
    <section className="flex gap-6">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <Badge variant="tag-group" icon={WorkoutIcon} size="md">
          Treino {workout.letter}
        </Badge>
        <h2 className="text-stat font-extrabold text-text-strong">{workout.name}</h2>
        {workout.description && <p className="text-body text-text">{workout.description}</p>}
        <div className="flex flex-wrap gap-2">
          <HeroMetric icon={Layers} label={formatExercisesCount(workout.exercises_count)} />
          <HeroMetric icon={Clock} label={formatEstimatedMinutes(workout.estimated_minutes)} />
        </div>
      </div>
      <FallbackImage src={workout.image_url} iconSize={64} className="hidden h-40 w-72 rounded-lg 2xl:flex" />
    </section>
  )
}
