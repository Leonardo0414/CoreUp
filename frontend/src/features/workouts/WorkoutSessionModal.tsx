import { CheckCircle2, Loader2, Play, Square, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { formatDuration } from '../../lib/format'
import type { WorkoutSummary } from '../../types/api'
import { useActiveSession, useCancelSession, useFinishSession, useStartSession, useUpdateSessionExercise } from './sessionApi'

type Props = {
  workout: Pick<WorkoutSummary, 'id' | 'letter' | 'name' | 'estimated_minutes'>
  onClose: () => void
}

export function WorkoutSessionModal({ workout, onClose }: Props) {
  const { data: activeSession, isLoading } = useActiveSession()
  const startSession = useStartSession()
  const finishSession = useFinishSession()
  const cancelSession = useCancelSession()
  const [error, setError] = useState<string | null>(null)
  const updateExercise = useUpdateSessionExercise()

  const session = activeSession?.workout_id === workout.id ? activeSession : null

  async function handleStart() {
    setError(null)
    try {
      await startSession.mutateAsync(workout.id)
    } catch {
      setError('Erro ao iniciar treino. Tente novamente.')
    }
  }

  async function handleFinish() {
    if (!session) return
    setError(null)
    try {
      await finishSession.mutateAsync(session.id)
      onClose()
    } catch {
      setError('Erro ao finalizar treino.')
    }
  }

  async function handleCancel() {
    if (!session) return
    setError(null)
    try {
      await cancelSession.mutateAsync(session.id)
      onClose()
    } catch {
      setError('Erro ao cancelar treino.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <Card className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-h2 font-bold text-text-strong">
            Treino {workout.letter} — {workout.name}
          </h2>
          <Button variant="icon" size="sm" icon={X} onClick={onClose} aria-label="Fechar" />
        </div>

        {isLoading && (
          <div className="flex justify-center py-8">
            <Loader2 size={32} className="animate-spin text-primary-500" />
          </div>
        )}

        {!isLoading && !session && (
          <div className="flex flex-col gap-4">
            <p className="text-body text-text-muted">
              Duração estimada: <strong className="text-text-strong">{formatDuration(workout.estimated_minutes)}</strong>
            </p>
            <p className="text-body text-text-muted">
              Pronto para começar? Registre sua sessão de treino para acompanhar sua evolução.
            </p>
            {error && <p className="text-caption text-danger-600">{error}</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button variant="outline" onClick={onClose} fullWidth>Cancelar</Button>
              <Button icon={Play} onClick={handleStart} loading={startSession.isPending} fullWidth>
                Iniciar treino
              </Button>
            </div>
          </div>
        )}

        {!isLoading && session && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-lg bg-success-50 px-4 py-3">
              <Loader2 size={20} className="animate-spin text-success-600" />
              <p className="text-body font-medium text-success-600">Treino em andamento</p>
            </div>
            <p className="text-body text-text-muted">
              Iniciado em: <strong className="text-text-strong">{new Date(session.started_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</strong>
            </p>
            {session.exercises.map(item => (
              <label
                key={item.id}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-blue-600"
                  checked={item.completed}
                  disabled={updateExercise.isPending}
                  onChange={async event => {
                    setError(null)
                    try {
                      await updateExercise.mutateAsync({
                        sessionId: session.id,
                        exerciseId: item.id,
                        completed: event.target.checked,
                      })
                    } catch {
                      setError('Erro ao atualizar exercício.')
                    }
                  }}
                />
                <span className="text-sm font-medium">
                  {item.exercise.name}
                </span>
              </label>
            ))}
            <p className="text-xs text-slate-500">
              {session.exercises.filter(item => item.completed).length}
              {' de '}
              {session.exercises.length}
              {' exercícios concluídos'}
            </p>
            {error && <p className="text-caption text-danger-600">{error}</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button
                variant="outline"
                icon={Square}
                onClick={handleCancel}
                loading={cancelSession.isPending}
                fullWidth
              >
                Cancelar treino
              </Button>
              <Button
                icon={CheckCircle2}
                onClick={handleFinish}
                loading={finishSession.isPending}
                fullWidth
              >
                Finalizar treino
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
