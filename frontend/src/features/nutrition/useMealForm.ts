import { useState, type FormEvent } from 'react'
import type { MealPayload, MealType } from '../../types/api'
import { useCreateMeal } from './api'

export const TODAY = new Date().toISOString().slice(0, 10)

export type MealFormState = {
  type: MealType | ''
  eaten_on: string
  eaten_at: string
  description: string
  calories: string
  protein_g: string
  carbs_g: string
  fat_g: string
}

const initialForm: MealFormState = {
  type: '',
  eaten_on: TODAY,
  eaten_at: '',
  description: '',
  calories: '',
  protein_g: '',
  carbs_g: '',
  fat_g: '',
}

function optionalNumber(value: string): number | undefined {
  return value ? Number(value) : undefined
}

/** Valida o formulário; devolve o payload ou a mensagem de erro. */
function validate(form: MealFormState): { payload: MealPayload } | { error: string } {
  if (!form.type) return { error: 'Selecione o tipo de refeição.' }
  if (!form.eaten_at) return { error: 'Informe o horário da refeição.' }
  const calories = Number(form.calories)
  if (!form.calories || isNaN(calories) || calories <= 0) {
    return { error: 'Informe as calorias (valor maior que zero).' }
  }
  return {
    payload: {
      type: form.type,
      eaten_on: form.eaten_on,
      eaten_at: form.eaten_at,
      description: form.description || undefined,
      calories,
      protein_g: optionalNumber(form.protein_g),
      carbs_g: optionalNumber(form.carbs_g),
      fat_g: optionalNumber(form.fat_g),
    },
  }
}

/** Estado do modal "Registrar refeição": abrir/fechar, campos, validação e envio. */
export function useMealForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState<MealFormState>(initialForm)
  const [error, setError] = useState<string | null>(null)
  const createMeal = useCreateMeal()

  function open() {
    setForm(initialForm)
    setError(null)
    setIsOpen(true)
  }

  function close() {
    setIsOpen(false)
  }

  function setField<K extends keyof MealFormState>(key: K, value: MealFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const result = validate(form)
    if ('error' in result) {
      setError(result.error)
      return
    }

    try {
      await createMeal.mutateAsync(result.payload)
      close()
    } catch {
      setError('Erro ao registrar refeição. Tente novamente.')
    }
  }

  return { isOpen, form, error, isPending: createMeal.isPending, open, close, setField, submit }
}
