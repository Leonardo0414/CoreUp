import { Mail } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { forgotPassword } from './api'
import { AuthCard } from './AuthCard'
import { AuthLink } from './AuthLink'
import { FormAlert } from './FormAlert'
import { useAuthForm } from './useAuthForm'

export function ForgotPasswordPage() {
  const [notice, setNotice] = useState<string | null>(null)
  const { errors, formError, submitting, field, handleSubmit } = useAuthForm({ email: '' }, async (values) => {
    setNotice(null)
    const response = await forgotPassword(values)
    setNotice(response.message)
  })

  return (
    <AuthCard
      title="Esqueci minha senha"
      subtitle="Informe seu e-mail para receber o link de redefinição."
      onSubmit={handleSubmit}
      footer={
        <>
          Lembrou a senha? <AuthLink to="/login">Entrar</AuthLink>
        </>
      }
    >
      {notice && <FormAlert tone="success">{notice}</FormAlert>}
      <FormField label="E-mail" icon={Mail} error={errors.email}>
        {(control) => (
          <Input {...control} {...field('email')} type="email" placeholder="Digite seu e-mail" autoComplete="email" />
        )}
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <Button type="submit" size="lg" fullWidth loading={submitting} className="mt-2">
        Enviar link
      </Button>
    </AuthCard>
  )
}
