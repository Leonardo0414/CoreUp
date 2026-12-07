import { useState } from 'react'
import { useParams } from 'react-router'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { NotFoundPage } from '../../NotFoundPage'
import { useWorkouts } from './api'
import { WorkoutCard } from './WorkoutCard'
import { NewWorkoutForm } from './NewWorkoutForm'
import { WorkoutDetailCard } from './WorkoutDetailCard'

export function WorkoutsPage() {
  const [showNewWorkout, setShowNewWorkout] = useState(false)

  const formulario = showNewWorkout
    ? <NewWorkoutForm onClose={() => setShowNewWorkout(false)} />
    : null

  const { workoutId } = useParams()
  const { data: workouts, isPending, isError } = useWorkouts()

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <PageHeader
        title="Meus Treinos"
        subtitle="Gerencie seus treinos, visualize os detalhes e inicie sua próxima sessão."
      />
      <button
        type="button"
        onClick={() => setShowNewWorkout(true)}
        className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
      >
        + Novo treino
      </button>
    </div>
  )

  if (isPending || isError || workouts.length === 0) {
    const message = isPending
      ? 'Carregando treinos...'
      : isError
        ? 'Não foi possível carregar os treinos.'
        : 'Você ainda não tem treinos.'
    return (
      <div className="flex flex-col gap-6">
        {header}
        {formulario}
        <Card className="text-text-muted">{message}</Card>
      </div>
    )
  }

  const selected = workoutId ? workouts.find((w) => String(w.id) === workoutId) : workouts[0]
  if (!selected) return <NotFoundPage />

  return (
    <div className="flex flex-col gap-6">
      {header}
      {formulario}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <Card padding="none" className="flex flex-col gap-4 p-4 lg:col-span-5">
          {workouts.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} selected={workout.id === selected.id} />
          ))}
        </Card>
        <div className="lg:col-span-7">
          <WorkoutDetailCard workoutId={selected.id} />
        </div>
      </div>
    </div>
  )
}
