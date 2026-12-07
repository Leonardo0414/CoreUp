import { X } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { useMeasureForm, type MeasureFormState } from '../hooks/useMeasureForm'

type NumberFieldConfig = {
  field: keyof MeasureFormState
  label: string
  step: string
  placeholder: string
}

const BODY_FIELDS: NumberFieldConfig[] = [
  { field: 'weight_kg', label: 'Peso (kg)', step: '0.1', placeholder: 'ex: 70.5' },
  { field: 'height_m', label: 'Altura (m)', step: '0.01', placeholder: 'ex: 1.70' },
]

const CIRCUMFERENCE_FIELDS: NumberFieldConfig[] = [
  { field: 'waist_cm', label: 'Cintura (cm)', step: '0.1', placeholder: 'ex: 80' },
  { field: 'arm_cm', label: 'Braço (cm)', step: '0.1', placeholder: 'ex: 35' },
  { field: 'thigh_cm', label: 'Coxa (cm)', step: '0.1', placeholder: 'ex: 55' },
]

export function MeasureModal({ onClose }: { onClose: () => void }) {
  const { form, fieldErrors, submitError, isPending, handleChange, handleSubmit } =
    useMeasureForm(onClose)

  function renderNumberField({ field, label, step, placeholder }: NumberFieldConfig) {
    return (
      <FormField key={field} label={label} error={fieldErrors[field]}>
        {(ctrl) => (
          <Input
            {...ctrl}
            type="number"
            step={step}
            placeholder={placeholder}
            value={form[field]}
            onChange={(e) => handleChange(field, e.target.value)}
          />
        )}
      </FormField>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal
      aria-label="Atualizar medidas"
    >
      <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-raised">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-h2 font-bold text-text-strong">Atualizar medidas</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-md text-text-muted hover:bg-surface-muted"
            aria-label="Fechar"
          >
            <X size={20} aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-2 gap-4">{BODY_FIELDS.map(renderNumberField)}</div>
          <div className="grid grid-cols-3 gap-4">{CIRCUMFERENCE_FIELDS.map(renderNumberField)}</div>

          <FormField label="Data da medição" error={fieldErrors.measured_at}>
            {(ctrl) => (
              <Input
                {...ctrl}
                type="date"
                value={form.measured_at}
                onChange={(e) => handleChange('measured_at', e.target.value)}
              />
            )}
          </FormField>

          {submitError && <p className="text-sm text-danger-600">{submitError}</p>}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" fullWidth onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" fullWidth loading={isPending}>
              Salvar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
