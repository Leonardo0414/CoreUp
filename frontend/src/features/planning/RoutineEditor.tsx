import { useEffect, useState } from 'react'
import { useWorkouts } from '../workouts/api'
import {
  useRoutine,
  useSaveRoutine,
  type RoutineInput,
} from './routineApi'
import type { ActivityType } from '../../types/api'

const DAYS = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
]

const TYPES: { value: ActivityType; label: string }[] = [
  { value: 'workout', label: 'Treino' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'diet', label: 'Dieta' },
  { value: 'rest', label: 'Descanso' },
]

export function RoutineEditor() {
  const routine = useRoutine()
  const saveRoutine = useSaveRoutine()
  const workouts = useWorkouts()

  const [activities, setActivities] = useState<RoutineInput[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!routine.data || loaded) return

    setActivities(
      routine.data.map(item => ({
        weekday: item.weekday,
        type: item.type,
        ...(item.workout
          ? { workout_id: item.workout.id }
          : {}),
        ...(item.duration_minutes !== null
          ? { duration_minutes: item.duration_minutes }
          : {}),
      }))
    )
    setLoaded(true)
  }, [routine.data, loaded])

  function change(index: number, values: Partial<RoutineInput>) {
    setSaved(false)
    setActivities(previous =>
      previous.map((item, i) =>
        i === index ? { ...item, ...values } : item
      )
    )
  }

  function add(weekday: number) {
    setSaved(false)

    setActivities(previous => [
      ...previous,
      {
        weekday,
        type: 'workout',
        workout_id: workouts.data?.[0]?.id,
      },
    ])
  }

  function remove(index: number) {
    setSaved(false)
    setActivities(previous =>
      previous.filter((_, i) => i !== index)
    )
  }

  async function handleSave() {
    setError('')
    setSaved(false)

    if (activities.length > 28) {
      setError('A rotina pode ter no máximo 28 atividades.')
      return
    }

    const payload: RoutineInput[] = []

    for (const item of activities) {
      if (
        item.type === 'workout' &&
        (!item.workout_id || item.workout_id <= 0)
      ) {
        setError('Selecione um treino em todas as atividades de treino.')
        return
      }

      payload.push({
        weekday: item.weekday,
        type: item.type,
        ...(item.type === 'workout'
          ? { workout_id: item.workout_id }
          : {}),
        ...(item.type === 'cardio'
          ? { duration_minutes: item.duration_minutes ?? 30 }
          : {}),
      })
    }

    for (let day = 1; day <= 7; day++) {
      const types = payload
        .filter(item => item.weekday === day)
        .map(item => item.type)

      if (
        new Set(types).size !== types.length ||
        (types.includes('rest') && types.length > 1)
      ) {
        setError(
          `Confira as atividades de ${DAYS[day - 1]}. Não repita tipos nem combine descanso com outras atividades.`
        )
        return
      }
    }

    try {
      await saveRoutine.mutateAsync(payload)
      setSaved(true)
    } catch {
      setError(
        'Não foi possível salvar a rotina. Confira as combinações de atividades.'
      )
    }
  }

  if (routine.isPending) {
    return <p>Carregando sua rotina...</p>
  }

  if (routine.isError || workouts.isError) {
    return (
      <p className="text-red-600">
        Não foi possível carregar a rotina ou os treinos.
        Atualize a página e tente novamente.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold">Minha rotina semanal</h2>
        <p className="mt-1 text-sm text-slate-500">
          Organize as atividades que se repetem durante a semana.
        </p>
      </div>

      {DAYS.map((day, dayIndex) => {
        const weekday = dayIndex + 1

        return (
          <section
            key={weekday}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-semibold">{day}</h3>
              <button
                type="button"
                onClick={() => add(weekday)}
                disabled={activities.length >= 28 || !loaded}
                className="rounded-lg border border-blue-300 px-3 py-2 text-sm font-medium text-blue-700 disabled:opacity-50"
              >
                + Atividade
              </button>
            </div>

            {activities.filter(a => a.weekday === weekday).length === 0 && (
              <p className="text-sm text-slate-400">
                Nenhuma atividade programada.
              </p>
            )}

            {activities.map((activity, index) => {
              if (activity.weekday !== weekday) return null

              return (
                <div
                  key={`${weekday}-${index}`}
                  className="mb-3 flex flex-col gap-3 rounded-lg bg-slate-50 p-3"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      aria-label={`Tipo de atividade de ${day}`}
                      className="min-w-40 flex-1 rounded-lg border p-2"
                      value={activity.type}
                      onChange={e => {
                        const type = e.target.value as ActivityType
                        change(index, {
                          type,
                          workout_id:
                            type === 'workout'
                              ? workouts.data?.[0]?.id
                              : undefined,
                          duration_minutes:
                            type === 'cardio' ? 30 : undefined,
                        })
                      }}
                    >
                      {TYPES.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="rounded-lg px-3 py-2 text-sm text-red-600"
                    >
                      Remover
                    </button>
                  </div>

                  {activity.type === 'workout' && (
                    <select
                      aria-label={`Treino de ${day}`}
                      className="w-full rounded-lg border p-2"
                      value={activity.workout_id ?? ''}
                      onChange={e =>
                        change(index, {
                          workout_id: Number(e.target.value),
                        })
                      }
                    >
                      <option value="">Selecione um treino</option>
                      {(workouts.data ?? []).map(workout => (
                        <option key={workout.id} value={workout.id}>
                          Treino {workout.letter} — {workout.name}
                        </option>
                      ))}
                    </select>
                  )}

                  {activity.type === 'cardio' && (
                    <label className="flex flex-col gap-1 text-sm">
                      Duração em minutos
                      <input
                        type="number"
                        min={5}
                        max={300}
                        className="rounded-lg border p-2"
                        value={activity.duration_minutes ?? 30}
                        onChange={e =>
                          change(index, {
                            duration_minutes: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                  )}
                </div>
              )
            })}
          </section>
        )
      })}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {saved && (
        <p role="status" className="text-sm text-green-700">
          Rotina salva com sucesso!
        </p>
      )}

      <button
        type="button"
        disabled={!loaded || saveRoutine.isPending}
        onClick={handleSave}
        className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {saveRoutine.isPending ? 'Salvando...' : 'Salvar rotina'}
      </button>
    </div>
  )
}
