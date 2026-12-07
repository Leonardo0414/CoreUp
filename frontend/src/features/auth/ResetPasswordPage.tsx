import { Lock } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { resetPassword } from './api'
import { AuthCard } from './AuthCard'
import { AuthLink } from './AuthLink'
import { FormAlert } from './FormAlert'
import { useAuthForm } from './useAuthForm'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''

  const { errors, formError, submitting, field, handleSubmit } = useAuthForm(
    { password: '', password_confirmation: '' },
    async (values) => {
      const response = await resetPassword({ ...values, token, email })
      navigate('/login', { replace: true, state: { notice: response.message } })
    },
  )

  const linkError = errors.email ?? errors.token ?? (token && email ? null : 'Este link de redefinição é inválido ou expirou.')

  return (
    <AuthCard
      title="Redefinir senha"
      subtitle="Crie uma nova senha para sua conta."
      onSubmit={handleSubmit}
      footer={
        <>
          Lembrou a senha? <AuthLink to="/login">Entrar</AuthLink>
        </>
      }
    >
      {linkError && (
        <FormAlert>
          {linkError} <AuthLink to="/esqueci-senha">Solicitar novo link</AuthLink>
        </FormAlert>
      )}
      <FormField label="Nova senha" icon={Lock} error={errors.password}>
        {(control) => (
          <PasswordInput {...control} {...field('password')} placeholder="Crie uma senha" autoComplete="new-password" />
        )}
      </FormField>
      <FormField label="Confirmar senha" icon={Lock} error={errors.password_confirmation}>
        {(control) => (
          <PasswordInput
            {...control}
            {...field('password_confirmation')}
            placeholder="Repita sua senha"
            autoComplete="new-password"
          />
        )}
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <Button type="submit" size="lg" fullWidth loading={submitting} disabled={!token || !email} className="mt-2">
        Redefinir senha
      </Button>
    </AuthCard>
  )
}
