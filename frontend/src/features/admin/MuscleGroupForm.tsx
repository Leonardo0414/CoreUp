import { type FormEvent, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { getErrorMessage, getValidationErrors } from '../../lib/api'
import type { AdminMuscleGroup } from '../../types/api'
import { useSaveMuscleGroup } from './api'

type Props = {
  group: AdminMuscleGroup | null
  onSaved: () => void
  onCancel: () => void
}

export function MuscleGroupForm({ group, onSaved, onCancel }: Props) {
  const [name, setName] = useState(group?.name ?? '')
  const [isActive, setIsActive] = useState(group?.is_active ?? true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const save = useSaveMuscleGroup()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setGeneralError(null)
    const trimmed = name.trim()
    if (trimmed.length < 2 || trimmed.length > 60) {
      setErrors({ name: 'O nome deve ter entre 2 e 60 caracteres.' })
      return
    }
    setErrors({})
    try {
      await save.mutateAsync({ id: group?.id, payload: { name: trimmed, is_active: isActive } })
      onSaved()
    } catch (error) {
      const apiErrors = getValidationErrors(error)
      if (apiErrors) setErrors(apiErrors)
      else setGeneralError(getErrorMessage(error, 'Não foi possível salvar o grupo muscular.'))
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {generalError && (
        <p role="alert" className="rounded-md bg-danger-50 px-4 py-3 text-danger-600">
          {generalError}
        </p>
      )}
      <FormField label="Nome" error={errors.name}>
        {(control) => <Input {...control} value={name} maxLength={60} required onChange={(e) => setName(e.target.value)} />}
      </FormField>
      <label className="flex items-center gap-3 font-semibold text-text-strong">
        <input type="checkbox" className="size-5 accent-primary-500" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Grupo muscular ativo
      </label>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={save.isPending}>
          Salvar
        </Button>
      </div>
    </form>
  )
}
