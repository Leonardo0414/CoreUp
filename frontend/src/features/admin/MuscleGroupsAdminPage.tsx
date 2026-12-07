import { Pencil, Plus, Shield, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { getErrorMessage } from '../../lib/api'
import { formatNumber } from '../../lib/format'
import type { AdminMuscleGroup } from '../../types/api'
import { AdminTabs } from './AdminTabs'
import { ListEmpty, ListError, ListLoading } from './AdminStates'
import { useAdminMuscleGroups, useDeactivateMuscleGroup } from './api'
import { MuscleGroupForm } from './MuscleGroupForm'

export function MuscleGroupsAdminPage() {
  const groups = useAdminMuscleGroups()
  const deactivate = useDeactivateMuscleGroup()
  const [editing, setEditing] = useState<AdminMuscleGroup | null | undefined>(undefined)
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDeactivate(group: AdminMuscleGroup) {
    if (!window.confirm(`Desativar o grupo muscular "${group.name}"?`)) return
    setActionError(null)
    try {
      await deactivate.mutateAsync(group.id)
    } catch (error) {
      setActionError(getErrorMessage(error, 'Não foi possível desativar o grupo muscular.'))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Administração"
        subtitle="Gerencie os grupos musculares"
        icon={Shield}
        action={
          <Button icon={Plus} onClick={() => setEditing(null)}>
            Novo grupo
          </Button>
        }
      />
      <AdminTabs />

      {actionError && (
        <p role="alert" className="rounded-md bg-danger-50 px-4 py-3 text-danger-600">
          {actionError}
        </p>
      )}

      {groups.isLoading ? (
        <ListLoading />
      ) : groups.isError || !groups.data ? (
        <ListError onRetry={() => groups.refetch()} />
      ) : groups.data.length === 0 ? (
        <ListEmpty message="Nenhum grupo muscular cadastrado." />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <ul className="divide-y divide-border">
            {groups.data.map((group) => (
              <li key={group.id} className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-text-strong">{group.name}</h2>
                  <p className="text-caption text-text-muted">
                    {formatNumber(group.exercises_count)} {group.exercises_count === 1 ? 'exercício' : 'exercícios'}
                  </p>
                </div>
                <Badge variant={group.is_active ? 'success' : 'neutral'}>{group.is_active ? 'Ativo' : 'Inativo'}</Badge>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" icon={Pencil} onClick={() => setEditing(group)} aria-label={`Editar ${group.name}`}>
                    Editar
                  </Button>
                  {group.is_active && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      className="text-danger-600"
                      loading={deactivate.isPending && deactivate.variables === group.id}
                      onClick={() => handleDeactivate(group)}
                      aria-label={`Desativar ${group.name}`}
                    >
                      Desativar
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {editing !== undefined && (
        <Modal title={editing ? 'Editar grupo muscular' : 'Novo grupo muscular'} onClose={() => setEditing(undefined)} className="max-w-md">
          <MuscleGroupForm group={editing} onSaved={() => setEditing(undefined)} onCancel={() => setEditing(undefined)} />
        </Modal>
      )}
    </div>
  )
}
