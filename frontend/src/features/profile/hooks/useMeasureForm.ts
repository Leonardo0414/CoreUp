import { useState, type FormEvent } from 'react'
import { getValidationErrors } from '../../../lib/api'
import { useAddMeasurement } from '../api'

export type MeasureFormState = {
  weight_kg: string
  height_m: string
  waist_cm: string
  arm_cm: string
  thigh_cm: string
  measured_at: string
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function optionalNumber(value: string): number | undefined {
  return value ? parseFloat(value) : undefined
}

/** Estado, validação e envio do formulário de medidas. */
export function useMeasureForm(onSuccess: () => void) {
  const addMeasurement = useAddMeasurement()
  const [form, setForm] = useState<MeasureFormState>(() => ({
    weight_kg: '',
    height_m: '',
    waist_cm: '',
    arm_cm: '',
    thigh_cm: '',
    measured_at: todayIso(),
  }))
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  function handleChange(field: keyof MeasureFormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: '' }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFieldErrors({})
    setSubmitError(null)

    if (!form.weight_kg || !form.measured_at) {
      setFieldErrors({
        weight_kg: !form.weight_kg ? 'Peso é obrigatório.' : '',
        measured_at: !form.measured_at ? 'Data é obrigatória.' : '',
      })
      return
    }

    try {
      await addMeasurement.mutateAsync({
        weight_kg: parseFloat(form.weight_kg),
        height_m: optionalNumber(form.height_m),
        waist_cm: optionalNumber(form.waist_cm),
        arm_cm: optionalNumber(form.arm_cm),
        thigh_cm: optionalNumber(form.thigh_cm),
        measured_at: form.measured_at,
      })
      onSuccess()
    } catch (err) {
      const ve = getValidationErrors(err)
      if (ve) {
        setFieldErrors(ve)
      } else {
        setSubmitError('Erro ao salvar. Tente novamente.')
      }
    }
  }

  return { form, fieldErrors, submitError, isPending: addMeasurement.isPending, handleChange, handleSubmit }
}
