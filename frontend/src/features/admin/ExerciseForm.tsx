import { type FormEvent, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { fieldClasses } from '../../components/ui/styles'
import { getErrorMessage, getValidationErrors } from '../../lib/api'
import type { AdminExercise, AdminMuscleGroup, ExercisePayload, ExerciseUnit, MuscleRole } from '../../types/api'
import { useSaveExercise } from './api'

type Props = {
  exercise: AdminExercise | null
  muscleGroups: AdminMuscleGroup[]
  onSaved: () => void
  onCancel: () => void
}

const URL_FIELDS = [
  ['thumbnail_url', 'URL da miniatura'],
  ['female_image_url', 'URL da imagem (feminino)'],
  ['male_image_url', 'URL da imagem (masculino)'],
  ['female_video_url', 'URL do vídeo (feminino)'],
  ['male_video_url', 'URL do vídeo (masculino)'],
] as const

const RANGE_FIELDS = [
  ['suggested_sets_min', 'Séries (mín.)'],
  ['suggested_sets_max', 'Séries (máx.)'],
  ['suggested_reps_min', 'Repetições (mín.)'],
  ['suggested_reps_max', 'Repetições (máx.)'],
] as const

type UrlField = (typeof URL_FIELDS)[number][0]
type RangeField = (typeof RANGE_FIELDS)[number][0]

type FormState = {
  name: string
  description: string
  unit: ExerciseUnit
  tips: string
  is_active: boolean
  roles: Record<number, MuscleRole | ''>
} & Record<UrlField | RangeField, string>

const EXERCISE_UNITS = ['reps', 'seconds'] as const satisfies readonly ExerciseUnit[]
const MUSCLE_ROLES = ['primary', 'secondary'] as const satisfies readonly MuscleRole[]

function isExerciseUnit(value: string): value is ExerciseUnit {
  return (EXERCISE_UNITS as readonly string[]).includes(value)
}

function isMuscleRole(value: string): value is MuscleRole {
  return (MUSCLE_ROLES as readonly string[]).includes(value)
}

const unitOptions = [
  { value: 'reps', label: 'Repetições' },
  { value: 'seconds', label: 'Segundos' },
]

const roleOptions = [
  { value: '', label: 'Não trabalha' },
  { value: 'primary', label: 'Principal' },
  { value: 'secondary', label: 'Secundário' },
]

function initialState(exercise: AdminExercise | null): FormState {
  const str = (value: string | number | null | undefined) => (value === null || value === undefined ? '' : String(value))
  return {
    name: exercise?.name ?? '',
    description: exercise?.description ?? '',
    unit: exercise?.unit ?? 'reps',
    tips: exercise?.tips.join('\n') ?? '',
    is_active: exercise?.is_active ?? true,
    roles: Object.fromEntries(exercise?.muscle_groups.map((m) => [m.id, m.role]) ?? []),
    suggested_sets_min: str(exercise?.suggested_sets_min),
    suggested_sets_max: str(exercise?.suggested_sets_max),
    suggested_reps_min: str(exercise?.suggested_reps_min),
    suggested_reps_max: str(exercise?.suggested_reps_max),
    thumbnail_url: str(exercise?.thumbnail_url),
    female_image_url: str(exercise?.female_image_url),
    male_image_url: str(exercise?.male_image_url),
    female_video_url: str(exercise?.female_video_url),
    male_video_url: str(exercise?.male_video_url),
  }
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function validate(form: FormState): Record<string, string> {
  const errors: Record<string, string> = {}
  const name = form.name.trim()
  if (!name) errors.name = 'Informe o nome do exercício.'
  else if (name.length < 3 || name.length > 100) errors.name = 'O nome deve ter entre 3 e 100 caracteres.'

  for (const [field] of RANGE_FIELDS) {
    const value = form[field]
    if (value !== '' && (!Number.isInteger(Number(value)) || Number(value) <= 0)) {
      errors[field] = 'Informe um número inteiro maior que zero.'
    }
  }
  for (const kind of ['sets', 'reps'] as const) {
    const min = form[`suggested_${kind}_min`]
    const max = form[`suggested_${kind}_max`]
    if (min !== '' && max !== '' && !errors[`suggested_${kind}_max`] && Number(min) > Number(max)) {
      errors[`suggested_${kind}_max`] = 'O máximo deve ser maior ou igual ao mínimo.'
    }
  }

  for (const [field] of URL_FIELDS) {
    if (form[field].trim() && !isValidUrl(form[field].trim())) errors[field] = 'Informe uma URL válida (http ou https).'
  }

  if (!Object.values(form.roles).includes('primary')) {
    errors.muscle_groups = 'Selecione ao menos um grupo muscular principal.'
  }
  return errors
}

function toPayload(form: FormState): ExercisePayload {
  const num = (value: string) => (value === '' ? null : Number(value))
  const text = (value: string) => value.trim() || null
  return {
    name: form.name.trim(),
    description: text(form.description),
    unit: form.unit,
    suggested_sets_min: num(form.suggested_sets_min),
    suggested_sets_max: num(form.suggested_sets_max),
    suggested_reps_min: num(form.suggested_reps_min),
    suggested_reps_max: num(form.suggested_reps_max),
    tips: form.tips.split('\n').map((tip) => tip.trim()).filter(Boolean),
    thumbnail_url: text(form.thumbnail_url),
    female_image_url: text(form.female_image_url),
    male_image_url: text(form.male_image_url),
    female_video_url: text(form.female_video_url),
    male_video_url: text(form.male_video_url),
    muscle_groups: Object.entries(form.roles)
      .flatMap(([id, role]) => (isMuscleRole(role) ? [{ id: Number(id), role }] : [])),
    is_active: form.is_active,
  }
}

/** Normaliza chaves aninhadas do 422 (ex.: `muscle_groups.0.id`, `tips.2`) para o campo do formulário. */
function normalizeApiErrors(errors: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, message] of Object.entries(errors)) {
    const field = key.split('.')[0]
    result[field] ??= message
  }
  return result
}

export function ExerciseForm({ exercise, muscleGroups, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<FormState>(() => initialState(exercise))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const save = useSaveExercise()

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setGeneralError(null)
    const clientErrors = validate(form)
    setErrors(clientErrors)
    if (Object.keys(clientErrors).length > 0) return

    try {
      await save.mutateAsync({ id: exercise?.id, payload: toPayload(form) })
      onSaved()
    } catch (error) {
      const apiErrors = getValidationErrors(error)
      if (apiErrors) setErrors(normalizeApiErrors(apiErrors))
      else setGeneralError(getErrorMessage(error, 'Não foi possível salvar o exercício.'))
    }
  }

  const selectableGroups = muscleGroups.filter((g) => g.is_active || form.roles[g.id])

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {generalError && (
        <p role="alert" className="rounded-md bg-danger-50 px-4 py-3 text-danger-600">
          {generalError}
        </p>
      )}

      <FormField label="Nome" error={errors.name}>
        {(control) => <Input {...control} value={form.name} maxLength={100} required onChange={(e) => set('name', e.target.value)} />}
      </FormField>

      <FormField label="Descrição" error={errors.description}>
        {(control) => (
          <textarea
            {...control}
            aria-invalid={control.invalid || undefined}
            rows={3}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className={`${fieldClasses(control.invalid)} h-auto py-3`}
          />
        )}
      </FormField>

      <FormField label="Unidade" error={errors.unit}>
        {(control) => (
          <Select {...control} options={unitOptions} value={form.unit} onChange={(e) => {
              if (isExerciseUnit(e.target.value)) set('unit', e.target.value)
            }} />
        )}
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {RANGE_FIELDS.map(([field, label]) => (
          <FormField key={field} label={label} error={errors[field]}>
            {(control) => (
              <Input {...control} type="number" inputMode="numeric" min={1} value={form[field]} onChange={(e) => set(field, e.target.value)} />
            )}
          </FormField>
        ))}
      </div>

      <FormField label="Dicas (uma por linha)" error={errors.tips}>
        {(control) => (
          <textarea
            {...control}
            aria-invalid={control.invalid || undefined}
            rows={4}
            value={form.tips}
            onChange={(e) => set('tips', e.target.value)}
            className={`${fieldClasses(control.invalid)} h-auto py-3`}
          />
        )}
      </FormField>

      <fieldset className="flex flex-col gap-3" aria-describedby={errors.muscle_groups ? 'muscle-groups-error' : undefined}>
        <legend className="mb-2 text-item font-semibold text-text-strong">Grupos musculares</legend>
        {selectableGroups.length === 0 ? (
          <p className="text-text-muted">Nenhum grupo muscular cadastrado.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {selectableGroups.map((group) => (
              <label key={group.id} className="flex flex-col gap-1">
                <span className="text-caption font-semibold text-text">{group.name}</span>
                <Select
                  options={roleOptions}
                  value={form.roles[group.id] ?? ''}
                  onChange={(e) => {
                    const role = e.target.value
                    set('roles', { ...form.roles, [group.id]: isMuscleRole(role) ? role : '' })
                  }}
                />
              </label>
            ))}
          </div>
        )}
        {errors.muscle_groups && (
          <p id="muscle-groups-error" className="text-caption text-danger-600">
            {errors.muscle_groups}
          </p>
        )}
      </fieldset>

      <div className="grid grid-cols-1 gap-4">
        {URL_FIELDS.map(([field, label]) => (
          <FormField key={field} label={label} error={errors[field]}>
            {(control) => (
              <Input {...control} type="url" placeholder="https://" value={form[field]} onChange={(e) => set(field, e.target.value)} />
            )}
          </FormField>
        ))}
      </div>

      <label className="flex items-center gap-3 font-semibold text-text-strong">
        <input type="checkbox" className="size-5 accent-primary-500" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />
        Exercício ativo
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
