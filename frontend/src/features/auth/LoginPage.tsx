import { Lock, Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { AuthCard } from './AuthCard'
import { AuthLink } from './AuthLink'
import { useAuth } from './AuthContext'
import { FormAlert } from './FormAlert'
import { useAuthForm } from './useAuthForm'

type LoginLocationState = { from?: string; notice?: string } | null

export function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as LoginLocationState
  const [notice] = useState(state?.notice)
  const { errors, formError, submitting, field, handleSubmit } = useAuthForm({ email: '', password: '' }, login)

  useEffect(() => {
    if (state?.notice) navigate(location.pathname, { replace: true, state: { from: state.from } })
  }, [state, location.pathname, navigate])

  const alert = errors.email ?? formError

  return (
    <AuthCard
      title="Entre na sua conta"
      subtitle="Informe seus dados para continuar."
      onSubmit={handleSubmit}
      footer={
        <>
          Ainda não tem uma conta? <AuthLink to="/cadastro">Cadastre-se</AuthLink>
        </>
      }
    >
      {notice && <FormAlert tone="success">{notice}</FormAlert>}
      <FormField label="E-mail" icon={Mail}>
        {(control) => (
          <Input
            {...control}
            {...field('email')}
            invalid={Boolean(errors.email)}
            type="email"
            placeholder="Digite seu e-mail"
            autoComplete="email"
          />
        )}
      </FormField>
      <FormField label="Senha" icon={Lock} error={errors.password}>
        {(control) => (
          <PasswordInput
            {...control}
            {...field('password')}
            placeholder="Digite sua senha"
            autoComplete="current-password"
          />
        )}
      </FormField>
      <p className="-mt-1 text-right text-body">
        <AuthLink to="/esqueci-senha">Esqueci minha senha</AuthLink>
      </p>
      {alert && <FormAlert>{alert}</FormAlert>}
      <Button type="submit" size="lg" fullWidth loading={submitting} className="mt-2">
        Entrar
      </Button>
    </AuthCard>
  )
}
