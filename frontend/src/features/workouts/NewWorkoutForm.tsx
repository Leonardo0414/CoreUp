import { useState, type FormEvent } from 'react'
import { useExercises } from '../exercises/api'
import { useCreateWorkout, useUpdateWorkout } from './api'
import type { WorkoutDetail } from '../../types/api'

type Props = {
  onClose: () => void
  workout?: WorkoutDetail
}

type ExerciseInput = {
  exercise_id: number
  sets: number
  reps_min: number
  reps_max: number
  rest_seconds: number
}

const emptyExercise = (): ExerciseInput => ({
  exercise_id: 0,
  sets: 3,
  reps_min: 12,
  reps_max: 12,
  rest_seconds: 60,
})

export function NewWorkoutForm({ onClose, workout }: Props) {
  const {
    data: catalog = [],
    isPending: loading,
    isError: catalogError,
  } = useExercises()

  const createWorkout = useCreateWorkout()
  const updateWorkout = useUpdateWorkout()
  const editing = Boolean(workout)

  const [letter, setLetter] = useState(workout?.letter ?? 'A')
  const [name, setName] = useState(workout?.name ?? '')
  const [description, setDescription] = useState(workout?.description ?? '')
  const [level, setLevel] = useState(workout?.level ?? 'beginner')
  const [minutes, setMinutes] = useState(workout?.estimated_minutes ?? 50)
  const [exercises, setExercises] = useState<ExerciseInput[]>(
    workout
      ? workout.exercises.map(item => ({
          exercise_id: item.exercise.id,
          sets: item.sets,
          reps_min: item.reps_min,
          reps_max: item.reps_max,
          rest_seconds: item.rest_seconds,
        }))
      : [emptyExercise()]
  )
  const [error, setError] = useState('')

  function updateExercise(
    index: number,
    field: keyof ExerciseInput,
    value: number
  ) {
    setExercises(previous =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    )
  }

  function addExercise() {
    if (exercises.length >= 20) return
    setExercises(previous => [...previous, emptyExercise()])
  }

  function removeExercise(index: number) {
    if (exercises.length <= 1) return
    setExercises(previous =>
      previous.filter((_, i) => i !== index)
    )
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const ids = exercises.map(item => item.exercise_id)

    if (ids.some(id => id <= 0)) {
      setError('Selecione todos os exercícios.')
      return
    }

    if (new Set(ids).size !== ids.length) {
      setError('Não repita o mesmo exercício no treino.')
      return
    }

    try {
      const payload = {
        letter,
        name: name.trim(),
        description: description.trim(),
        level,
        estimated_minutes: minutes,
        exercises,
      }

      if (workout) {
        await updateWorkout.mutateAsync({
          id: workout.id,
          data: payload,
        })
      } else {
        await createWorkout.mutateAsync(payload)
      }

      onClose()
    } catch {
      setError(
        'Não foi possível salvar. Confira os dados e a letra do treino.'
      )
    }
  }

  return (
    <form
      onSubmit={save}
      className="flex flex-col gap-5 rounded-xl border bg-white p-5 sm:p-6"
    >
      <h2 className="text-xl font-bold">
        {editing ? 'Editar treino' : 'Novo treino'}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          Letra do treino
          <input
            className="mt-1 w-full rounded-lg border p-2"
            value={letter}
            pattern="[A-Z]"
            maxLength={1}
            onChange={e =>
              setLetter(e.target.value.toUpperCase())
            }
            required
          />
        </label>

        <label className="block">
          Nome do treino
          <input
            className="mt-1 w-full rounded-lg border p-2"
            value={name}
            maxLength={100}
            placeholder="Ex.: Peito e tríceps"
            onChange={e => setName(e.target.value)}
            required
          />
        </label>

        <label className="block">
          Nível
          <select
            className="mt-1 w-full rounded-lg border p-2"
            value={level}
            onChange={e => setLevel(e.target.value)}
          >
            <option value="beginner">Iniciante</option>
            <option value="intermediate">Intermediário</option>
            <option value="advanced">Avançado</option>
          </select>
        </label>

        <label className="block">
          Duração estimada (minutos)
          <input
            type="number"
            min={5}
            max={240}
            className="mt-1 w-full rounded-lg border p-2"
            value={minutes}
            onChange={e => setMinutes(Number(e.target.value))}
            required
          />
        </label>
      </div>

      <label className="block">
        Descrição (opcional)
        <textarea
          className="mt-1 w-full rounded-lg border p-2"
          value={description}
          maxLength={1000}
          rows={2}
          onChange={e => setDescription(e.target.value)}
          placeholder="Descreva o objetivo deste treino"
        />
      </label>

      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Exercícios</h3>
        <span className="text-sm text-slate-500">
          {exercises.length} de 20
        </span>
      </div>

      {loading && <p>Carregando exercícios...</p>}

      {catalogError && (
        <p className="text-sm text-red-600">
          Não foi possível carregar a lista de exercícios.
        </p>
      )}

      {exercises.map((item, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold">
              Exercício {index + 1}
            </h4>

            {exercises.length > 1 && (
              <button
                type="button"
                onClick={() => removeExercise(index)}
                className="text-sm font-medium text-red-600"
              >
                Remover
              </button>
            )}
          </div>

          <label>
            Selecione o exercício
            <select
              className="mt-1 w-full rounded-lg border bg-white p-2"
              value={item.exercise_id}
              onChange={e =>
                updateExercise(
                  index,
                  'exercise_id',
                  Number(e.target.value)
                )
              }
              required
            >
              <option value={0}>Escolha um exercício</option>
              {catalog.map(exercise => (
                <option
                  key={exercise.id}
                  value={exercise.id}
                  disabled={exercises.some(
                    (other, i) =>
                      i !== index &&
                      other.exercise_id === exercise.id
                  )}
                >
                  {exercise.name}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label>
              Séries
              <input
                type="number"
                min={1}
                max={10}
                required
                className="mt-1 w-full rounded-lg border p-2"
                value={item.sets}
                onChange={e =>
                  updateExercise(index, 'sets', Number(e.target.value))
                }
              />
            </label>

            <label>
              Rep. mín.
              <input
                type="number"
                min={1}
                max={100}
                required
                className="mt-1 w-full rounded-lg border p-2"
                value={item.reps_min}
                onChange={e =>
                  updateExercise(index, 'reps_min', Number(e.target.value))
                }
              />
            </label>

            <label>
              Rep. máx.
              <input
                type="number"
                min={item.reps_min}
                max={100}
                required
                className="mt-1 w-full rounded-lg border p-2"
                value={item.reps_max}
                onChange={e =>
                  updateExercise(index, 'reps_max', Number(e.target.value))
                }
              />
            </label>

            <label>
              Descanso (s)
              <input
                type="number"
                min={0}
                max={600}
                required
                className="mt-1 w-full rounded-lg border p-2"
                value={item.rest_seconds}
                onChange={e =>
                  updateExercise(
                    index,
                    'rest_seconds',
                    Number(e.target.value)
                  )
                }
              />
            </label>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addExercise}
        disabled={exercises.length >= 20}
        className="rounded-lg border border-blue-300 bg-blue-50 p-3 font-semibold text-blue-700 disabled:opacity-50"
      >
        + Adicionar outro exercício
      </button>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading || catalogError || createWorkout.isPending || updateWorkout.isPending}
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          {createWorkout.isPending || updateWorkout.isPending ? 'Salvando...' : editing ? 'Salvar alterações' : 'Salvar treino'}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border px-5 py-3"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
