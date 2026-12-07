import { useState, type FormEvent } from 'react'
import type { Goal, GoalType } from '../../types/api'
import {
  useGoals,
  useCreateGoal,
  useUpdateGoal,
  useDeleteGoal,
  useMakePrimaryGoal,
  type GoalInput,
} from './api'

const TYPES: { value: GoalType; label: string }[] = [
  { value: 'gain_muscle', label: 'Ganhar massa muscular' },
  { value: 'lose_weight', label: 'Emagrecer' },
  { value: 'lose_fat', label: 'Perder gordura' },
  { value: 'improve_conditioning', label: 'Melhorar condicionamento' },
  { value: 'maintain_health', label: 'Manter a saúde' },
  { value: 'custom', label: 'Meta personalizada' },
]

function GoalForm({
  goal,
  onClose,
}: {
  goal?: Goal
  onClose: () => void
}) {
  const create = useCreateGoal()
  const update = useUpdateGoal()

  const [title, setTitle] = useState(goal?.title ?? '')
  const [type, setType] = useState<GoalType>(
    goal?.type ?? 'gain_muscle'
  )
  const [targetValue, setTargetValue] = useState(
    goal?.target_value?.toString() ?? ''
  )
  const [continuous, setContinuous] = useState(
    goal?.is_continuous ?? true
  )
  const [dueDate, setDueDate] = useState(goal?.due_date ?? '')
  const [primary, setPrimary] = useState(goal?.is_primary ?? false)
  const [error, setError] = useState('')

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const payload: GoalInput = {
      title: title.trim(),
      type,
      target_value:
        targetValue.trim() === '' ? null : Number(targetValue),
      is_continuous: continuous,
      due_date: continuous ? null : dueDate,
      is_primary: primary,
    }

    try {
      if (goal) {
        await update.mutateAsync({ id: goal.id, data: payload })
      } else {
        await create.mutateAsync(payload)
      }
      onClose()
    } catch {
      setError(
        'Não foi possível salvar. Confira o prazo, os campos e o limite de 5 metas ativas.'
      )
    }
  }

  return (
    <form
      onSubmit={save}
      className="flex flex-col gap-4 rounded-xl border border-blue-200 bg-white p-5"
    >
      <h3 className="text-lg font-bold">
        {goal ? 'Editar meta' : 'Nova meta'}
      </h3>

      <label className="flex flex-col gap-1">
        Título da meta
        <input
          required
          minLength={3}
          maxLength={100}
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Ex.: Ganhar massa muscular"
          className="rounded-lg border p-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        Tipo de objetivo
        <select
          value={type}
          onChange={e => setType(e.target.value as GoalType)}
          className="rounded-lg border p-2"
        >
          {TYPES.map(item => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        Valor-alvo (opcional)
        <input
          type="number"
          min={0}
          max={99999.9}
          step={0.1}
          value={targetValue}
          onChange={e => setTargetValue(e.target.value)}
          placeholder="Ex.: 70"
          className="rounded-lg border p-2"
        />
      </label>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={continuous}
          onChange={e => setContinuous(e.target.checked)}
        />
        Esta é uma meta contínua (sem prazo)
      </label>

      {!continuous && (
        <label className="flex flex-col gap-1">
          Prazo para alcançar a meta
          <input
            type="date"
            required
            value={dueDate}
            min={(() => {
              const d = new Date()
              d.setDate(d.getDate() + 1)
              return [
                d.getFullYear(),
                String(d.getMonth() + 1).padStart(2, '0'),
                String(d.getDate()).padStart(2, '0'),
              ].join('-')
            })()}
            onChange={e => setDueDate(e.target.value)}
            className="rounded-lg border p-2"
          />
        </label>
      )}

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={primary}
          onChange={e => setPrimary(e.target.checked)}
        />
        Definir como minha meta principal
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={create.isPending || update.isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
        >
          {create.isPending || update.isPending
            ? 'Salvando...'
            : goal
              ? 'Salvar alterações'
              : 'Salvar meta'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border px-5 py-2"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}

export function GoalsEditor() {
  const { data: goals = [], isPending, isError } = useGoals()
  const deleteGoal = useDeleteGoal()
  const makePrimary = useMakePrimaryGoal()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)
  const [error, setError] = useState('')

  async function remove(goal: Goal) {
    if (!window.confirm(`Excluir a meta "${goal.title}"?`)) return

    setError('')
    try {
      await deleteGoal.mutateAsync(goal.id)
    } catch {
      setError('Não foi possível excluir a meta.')
    }
  }

  async function setMain(goal: Goal) {
    setError('')
    try {
      await makePrimary.mutateAsync(goal.id)
    } catch {
      setError('Não foi possível definir a meta principal.')
    }
  }

  if (isPending) return <p>Carregando suas metas...</p>

  if (isError) {
    return (
      <p className="text-red-600">
        Não foi possível carregar suas metas.
      </p>
    )
  }

  const activeGoals = goals.filter(goal => !goal.achieved_at)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Metas e Objetivos</h2>
          <p className="text-sm text-slate-500">
            {activeGoals.length} de 5 metas ativas
          </p>
        </div>
        <button
          type="button"
          disabled={activeGoals.length >= 5}
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          + Nova meta
        </button>
      </div>

      {formOpen && (
        <GoalForm
          key={editing?.id ?? 'nova'}
          goal={editing ?? undefined}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
        />
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {goals.length === 0 && (
        <div className="rounded-xl border bg-white p-6 text-slate-500">
          Você ainda não cadastrou nenhuma meta.
        </div>
      )}

      {goals.map(goal => (
        <div
          key={goal.id}
          className="flex flex-col gap-3 rounded-xl border bg-white p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{goal.title}</h3>
            {goal.is_primary && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                Principal
              </span>
            )}
            {goal.achieved_at && (
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                Alcançada
              </span>
            )}
          </div>

          <p className="text-sm text-slate-500">
            {TYPES.find(item => item.value === goal.type)?.label}
            {' • '}
            {goal.is_continuous
              ? 'Meta contínua'
              : `Prazo: ${goal.due_date ?? 'Não informado'}`}
            {goal.target_value !== null
              ? ` • Alvo: ${goal.target_value}`
              : ''}
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(goal)
                setFormOpen(true)
              }}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              Editar
            </button>

            {!goal.is_primary && (
              <button
                type="button"
                disabled={makePrimary.isPending}
                onClick={() => setMain(goal)}
                className="rounded-lg border border-blue-300 px-3 py-2 text-sm text-blue-700 disabled:opacity-50"
              >
                Tornar principal
              </button>
            )}

            <button
              type="button"
              disabled={deleteGoal.isPending}
              onClick={() => remove(goal)}
              className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-600 disabled:opacity-50"
            >
              Excluir
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
