import { X } from 'lucide-react'
import type { FormEvent, InputHTMLAttributes } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { isMealType, mealTypeOptions } from './mealTypes'
import type { MealFormState } from './useMealForm'

type TextField = Exclude<keyof MealFormState, 'type'>

type MealFormModalProps = {
  form: MealFormState
  error: string | null
  isPending: boolean
  onFieldChange: <K extends keyof MealFormState>(key: K, value: MealFormState[K]) => void
  onSubmit: (e: FormEvent) => void
  onClose: () => void
}

export function MealFormModal({
  form,
  error,
  isPending,
  onFieldChange,
  onSubmit,
  onClose,
}: MealFormModalProps) {
  function field(
    label: string,
    key: TextField,
    inputProps: InputHTMLAttributes<HTMLInputElement>,
  ) {
    return (
      <FormField label={label}>
        {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
          <Input
            id={id}
            invalid={invalid}
            aria-describedby={ariaDescribedby}
            {...inputProps}
            value={form[key]}
            onChange={(e) => onFieldChange(key, e.target.value)}
          />
        )}
      </FormField>
    )
  }

  const optionalGrams = { type: 'number', min: 0, placeholder: 'Opcional' } as const

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <Card className="w-full max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-h2 font-bold text-text-strong">Registrar refeição</h2>
          <Button variant="icon" size="sm" icon={X} onClick={onClose} aria-label="Fechar" />
        </div>

        <form onSubmit={onSubmit} noValidate>
          <div className="flex flex-col gap-4">
            <FormField label="Tipo de refeição">
              {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                <Select
                  id={id}
                  invalid={invalid}
                  aria-describedby={ariaDescribedby}
                  options={mealTypeOptions}
                  placeholder="Selecione o tipo"
                  value={form.type}
                  onChange={(e) => {
                    const value = e.target.value
                    onFieldChange('type', isMealType(value) ? value : '')
                  }}
                />
              )}
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              {field('Data', 'eaten_on', { type: 'date' })}
              {field('Horário', 'eaten_at', { type: 'time' })}
            </div>

            {field('Calorias (kcal)', 'calories', { type: 'number', min: 1, placeholder: 'Ex: 450' })}

            <div className="grid grid-cols-3 gap-3">
              {field('Proteínas (g)', 'protein_g', optionalGrams)}
              {field('Carboidratos (g)', 'carbs_g', optionalGrams)}
              {field('Gorduras (g)', 'fat_g', optionalGrams)}
            </div>

            {error && <p className="text-caption text-danger-600">{error}</p>}

            <div className="mt-2 flex justify-end gap-3">
              <Button variant="outline" onClick={onClose} type="button">
                Cancelar
              </Button>
              <Button type="submit" loading={isPending}>
                Registrar
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  )
}
