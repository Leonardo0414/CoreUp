import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react'
import { getErrorMessage, getValidationErrors } from '../../lib/api'

const GENERIC_ERROR = 'Não foi possível concluir. Tente novamente.'

export function useAuthForm<T extends Record<string, string>>(initial: T, submit: (values: T) => Promise<unknown>) {
  const [values, setValues] = useState<T>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement | null>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function field(name: keyof T & string) {
    return {
      name,
      value: values[name],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setValues((current) => ({ ...current, [name]: event.target.value })),
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    formRef.current = event.currentTarget
    setSubmitting(true)
    setErrors({})
    setFormError(null)
    try {
      await submit(values)
    } catch (error) {
      const fieldErrors = getValidationErrors(error)
      if (fieldErrors) setErrors(fieldErrors)
      else setFormError(getErrorMessage(error, GENERIC_ERROR))
    } finally {
      setSubmitting(false)
    }
  }

  return { values, errors, setErrors, formError, submitting, field, handleSubmit }
}
