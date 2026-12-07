import { useState, type FormEvent } from 'react'
import { useWorkouts } from '../workouts/api'
import { useCreatePlannedActivity, useUpdatePlannedActivity, useDeletePlannedActivity } from './api'
import type { CreatePlannedActivityInput } from './api'
import type { PlannedActivity } from '../../types/api'

type Props = {
  onClose: () => void
  activity?: PlannedActivity
}

function todayLocal() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function PlanningForm({ onClose, activity }: Props) {
  const [date, setDate] = useState(activity?.date ?? todayLocal())
  const [type, setType] =
    useState<CreatePlannedActivityInput['type']>(activity?.type ?? 'workout')
  const [workoutId, setWorkoutId] = useState(activity?.workout ? String(activity.workout.id) : '')
  const [duration, setDuration] = useState(activity?.duration_minutes ?? 30)
  const [error, setError] = useState('')

  const { data: workouts = [], isError: workoutsError } =
    useWorkouts()

  const create = useCreatePlannedActivity()
  const update = useUpdatePlannedActivity()
  const remove = useDeletePlannedActivity()

  async function handleDelete() {
    if (!activity) return

    if (!window.confirm('Deseja realmente excluir esta atividade?')) {
      return
    }

    setError('')

    try {
      await remove.mutateAsync(activity.id)
      onClose()
    } catch {
      setError('Não foi possível excluir a atividade.')
    }
  }


  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (type === 'workout' && !workoutId) {
      setError('Selecione um treino.')
      return
    }

    const payload: CreatePlannedActivityInput = {
      date,
      type,
    }

    if (type === 'workout') {
      payload.workout_id = Number(workoutId)
    }

    if (type === 'cardio') {
      payload.duration_minutes = duration
    }

    try {
      if (activity) {
        await update.mutateAsync({ id: activity.id, data: payload })
      } else {
        await create.mutateAsync(payload)
      }
      onClose()
    } catch {
      setError(
        'Não foi possível salvar. Verifique se já existe uma atividade incompatível nessa data.'
      )
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <form
        onSubmit={save}
        className="my-auto flex w-full max-w-lg flex-col gap-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {activity ? 'Editar atividade' : 'Planejar atividade'}
          </h2>
          <button type="button" onClick={onClose}>
            Fechar
          </button>
        </div>

        <label className="flex flex-col gap-1">
          Data
          <input
            type="date"
            required
            value={date}
            onChange={e => setDate(e.target.value)}
            className="rounded-lg border p-2"
          />
        </label>

        <label className="flex flex-col gap-1">
          Tipo de atividade
          <select
            value={type}
            onChange={e => setType(
              e.target.value as CreatePlannedActivityInput['type']
            )}
            className="rounded-lg border p-2"
          >
            <option value="workout">Treino</option>
            <option value="cardio">Cardio</option>
            <option value="diet">Dieta</option>
            <option value="rest">Descanso</option>
          </select>
        </label>

        {type === 'workout' && (
          <label className="flex flex-col gap-1">
            Escolha o treino
            <select
              required
              value={workoutId}
              onChange={e => setWorkoutId(e.target.value)}
              className="rounded-lg border p-2"
            >
              <option value="">Selecione um treino</option>
              {workouts.map(workout => (
                <option key={workout.id} value={workout.id}>
                  Treino {workout.letter} — {workout.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {type === 'workout' && workoutsError && (
          <p className="text-sm text-red-600">
            Não foi possível carregar os treinos.
          </p>
        )}

        {type === 'cardio' && (
          <label className="flex flex-col gap-1">
            Duração em minutos
            <input
              type="number"
              min={5}
              max={300}
              required
              value={duration}
              onChange={e => setDuration(Number(e.target.value))}
              className="rounded-lg border p-2"
            />
          </label>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={create.isPending || update.isPending || (type === 'workout' && workoutsError)}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
          >
            {create.isPending || update.isPending ? 'Salvando...' : activity ? 'Salvar alterações' : 'Salvar atividade'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-5 py-2"
          >
            Cancelar
          </button>
          {activity && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={remove.isPending || update.isPending}
              className="rounded-lg border border-red-300 px-5 py-2 text-red-600 disabled:opacity-50"
            >
              {remove.isPending ? 'Excluindo...' : 'Excluir atividade'}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
