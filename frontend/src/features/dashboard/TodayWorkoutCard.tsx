import { Dumbbell, Moon, Play, type LucideIcon } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { LEVEL_LABELS } from './constants'
import type { Dashboard } from './types'

type TodayWorkout = Dashboard['today_workout']
type Workout = NonNullable<TodayWorkout['workout']>

function EmptyState({ icon: Icon, message }: { icon: LucideIcon; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
      <Icon size={40} className="text-text-muted" />
      <p className="text-body text-text-muted">{message}</p>
    </div>
  )
}

function WorkoutDetails({ workout: w, trainingPlan }: { workout: Workout; trainingPlan: TodayWorkout['training_plan'] }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-h2 font-bold text-text-strong">Seu treino de hoje</h2>
        {trainingPlan && <Badge variant="primary">Plano: {trainingPlan}</Badge>}
      </div>

      <p className="text-subtitle font-semibold text-text-strong">
        Treino {w.letter} — {w.name}
      </p>

      <div className="flex flex-wrap gap-3">
        <Badge variant="neutral">≈ {w.estimated_minutes} min</Badge>
        <Badge variant="neutral">{LEVEL_LABELS[w.level]}</Badge>
        <Badge variant="neutral">{w.exercises_count} exercícios</Badge>
      </div>

      {w.description && <p className="text-body text-text-muted">{w.description}</p>}

      {w.image_url && (
        <img
          src={w.image_url}
          alt={`Treino ${w.letter} — ${w.name}`}
          className="h-32 w-full rounded-md object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
      )}

      <div className="mt-auto pt-2">
        <Button icon={Play} disabled title="Disponível em breve">
          Iniciar treino
        </Button>
      </div>
    </>
  )
}

export function TodayWorkoutCard({ todayWorkout }: { todayWorkout: TodayWorkout }) {
  const { status, workout, training_plan } = todayWorkout

  return (
    <Card className="col-span-7 flex flex-col gap-4">
      {status === 'rest' && <EmptyState icon={Moon} message="Hoje é dia de descanso." />}
      {status === 'workout' && workout && <WorkoutDetails workout={workout} trainingPlan={training_plan} />}
      {(status === 'none' || (status === 'workout' && !workout)) && (
        <EmptyState icon={Dumbbell} message="Nenhum treino planejado para hoje." />
      )}
    </Card>
  )
}
