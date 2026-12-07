import { Play } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { WorkoutIcon } from '../../components/ui/WorkoutIcon'
import { ExerciseListItem } from './ExerciseListItem'
import { formatExercisesCount } from './format'
import { useWorkout } from './api'
import { WorkoutHero } from './WorkoutHero'
import { WorkoutSessionModal } from './WorkoutSessionModal'
import { NewWorkoutForm } from './NewWorkoutForm'
import { useDeleteWorkout } from './api'
import { useNavigate } from 'react-router'

export function WorkoutDetailCard({ workoutId }: { workoutId: number }) {
  const { data: workout, isPending, isError } = useWorkout(workoutId)
  const [sessionOpen, setSessionOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const deleteWorkout = useDeleteWorkout()
  const navigate = useNavigate()

  async function handleDelete() {
    if (!window.confirm('Deseja realmente excluir este treino?')) {
      return
    }

    try {
      await deleteWorkout.mutateAsync(workoutId)
      navigate('/treinos')
    } catch {
      window.alert('Não foi possível excluir o treino.')
    }
  }

  if (isPending) return <Card className="text-text-muted">Carregando treino...</Card>
  if (isError) return <Card className="text-text-muted">Não foi possível carregar o treino.</Card>

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setEditing(value => !value)}
          className="rounded-lg border border-blue-300 px-4 py-2 text-blue-700"
        >
          {editing ? 'Fechar edição' : 'Editar treino'}
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteWorkout.isPending}
          className="rounded-lg border border-red-300 px-4 py-2 text-red-600 disabled:opacity-50"
        >
          {deleteWorkout.isPending ? 'Excluindo...' : 'Excluir treino'}
        </button>
      </div>

      {editing && (
        <NewWorkoutForm
          workout={workout}
          onClose={() => setEditing(false)}
        />
      )}

      <Card className="flex flex-col gap-4">
        <WorkoutHero workout={workout} />
        <div className="flex items-center justify-between border-t border-border pt-4">
          <h3 className="flex items-center gap-3 text-item font-bold text-text-strong">
            <WorkoutIcon size={22} className="text-primary-500" aria-hidden />
            Exercícios do treino
          </h3>
          <Badge variant="neutral" className="border border-border bg-surface">
            {formatExercisesCount(workout.exercises_count)}
          </Badge>
        </div>
        <ul className="flex max-h-68 flex-col gap-2 overflow-y-auto">
          {workout.exercises.map((item) => (
            <ExerciseListItem key={item.id} item={item} workoutId={workout.id} />
          ))}
        </ul>
        <Button size="lg" icon={Play} fullWidth onClick={() => setSessionOpen(true)}>
          Iniciar treino
        </Button>
      </Card>

      {sessionOpen && (
        <WorkoutSessionModal
          workout={workout}
          onClose={() => setSessionOpen(false)}
        />
      )}
    </>
  )
}
