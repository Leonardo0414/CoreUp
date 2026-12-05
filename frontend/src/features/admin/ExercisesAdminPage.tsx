import { Dumbbell, Pencil, Plus, Search, Shield, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { getErrorMessage } from '../../lib/api'
import type { AdminExercise } from '../../types/api'
import { AdminTabs } from './AdminTabs'
import { ListEmpty, ListError, ListLoading } from './AdminStates'
import { useAdminExercises, useAdminMuscleGroups, useDeactivateExercise } from './api'
import { ExerciseForm } from './ExerciseForm'

function useDebounced<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function ExercisesAdminPage() {
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounced(searchInput.trim())
  const [muscleGroup, setMuscleGroup] = useState('')
  const [editing, setEditing] = useState<AdminExercise | null | undefined>(undefined)
  const [actionError, setActionError] = useState<string | null>(null)

  // A página volta para 1 sempre que a busca ou o filtro mudam.
  const filterKey = `${search}|${muscleGroup}`
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 })
  const page = pageState.key === filterKey ? pageState.page : 1
  const setPage = (next: number) => setPageState({ key: filterKey, page: next })

  const exercises = useAdminExercises({ page, search, muscleGroup })
  const muscleGroups = useAdminMuscleGroups()
  const deactivate = useDeactivateExercise()

  const filterOptions = [
    { value: '', label: 'Todos os grupos musculares' },
    ...(muscleGroups.data ?? []).map((g) => ({ value: g.slug, label: g.name })),
  ]

  async function handleDeactivate(exercise: AdminExercise) {
    if (!window.confirm(`Desativar o exercício "${exercise.name}"? Ele deixará de aparecer para os usuários.`)) return
    setActionError(null)
    try {
      await deactivate.mutateAsync(exercise.id)
    } catch (error) {
      setActionError(getErrorMessage(error, 'Não foi possível desativar o exercício.'))
    }
  }

  const list = exercises.data

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Administração"
        subtitle="Gerencie o catálogo de exercícios"
        icon={Shield}
        action={
          <Button icon={Plus} onClick={() => setEditing(null)}>
            Novo exercício
          </Button>
        }
      />
      <AdminTabs />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label htmlFor="admin-exercise-search" className="sr-only">
            Buscar exercício
          </label>
          <Input
            id="admin-exercise-search"
            type="search"
            placeholder="Buscar exercício pelo nome"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            endAdornment={<Search size={18} className="text-text-muted" aria-hidden />}
          />
        </div>
        <div>
          <label htmlFor="admin-exercise-muscle" className="sr-only">
            Filtrar por grupo muscular
          </label>
          <Select id="admin-exercise-muscle" options={filterOptions} value={muscleGroup} onChange={(e) => setMuscleGroup(e.target.value)} />
        </div>
      </div>

      {actionError && (
        <p role="alert" className="rounded-md bg-danger-50 px-4 py-3 text-danger-600">
          {actionError}
        </p>
      )}

      {exercises.isLoading ? (
        <ListLoading />
      ) : exercises.isError || !list ? (
        <ListError onRetry={() => exercises.refetch()} />
      ) : list.data.length === 0 ? (
        <ListEmpty message={search || muscleGroup ? 'Nenhum exercício encontrado para este filtro.' : 'Nenhum exercício cadastrado.'} />
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy={exercises.isFetching || undefined}>
            {list.data.map((exercise) => (
              <li key={exercise.id}>
                <Card className="flex h-full flex-col gap-4 p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    {exercise.thumbnail_url ? (
                      <img src={exercise.thumbnail_url} alt={`Miniatura do exercício ${exercise.name}`} className="size-14 shrink-0 rounded-md object-cover" />
                    ) : (
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-500">
                        <Dumbbell size={24} aria-hidden />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-item font-bold text-text-strong">{exercise.name}</h2>
                      <p className="mt-1 text-caption text-text-muted">
                        {exercise.muscle_groups.map((m) => m.name).join(', ') || 'Sem grupo muscular'}
                      </p>
                    </div>
                    <Badge variant={exercise.is_active ? 'success' : 'neutral'}>{exercise.is_active ? 'Ativo' : 'Inativo'}</Badge>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" icon={Pencil} onClick={() => setEditing(exercise)} aria-label={`Editar ${exercise.name}`}>
                      Editar
                    </Button>
                    {exercise.is_active && (
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Trash2}
                        className="text-danger-600"
                        loading={deactivate.isPending && deactivate.variables === exercise.id}
                        onClick={() => handleDeactivate(exercise)}
                        aria-label={`Desativar ${exercise.name}`}
                      >
                        Desativar
                      </Button>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
          <Pagination page={list.meta.current_page} lastPage={list.meta.last_page} total={list.meta.total} onChange={setPage} />
        </>
      )}

      {editing !== undefined && (
        <Modal title={editing ? 'Editar exercício' : 'Novo exercício'} onClose={() => setEditing(undefined)}>
          <ExerciseForm
            exercise={editing}
            muscleGroups={muscleGroups.data ?? []}
            onSaved={() => setEditing(undefined)}
            onCancel={() => setEditing(undefined)}
          />
        </Modal>
      )}
    </div>
  )
}
