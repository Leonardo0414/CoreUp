import { Lock, Mail, Target, User } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { Select, type SelectOption } from '../../components/ui/Select'
import type { RegisterPayload } from '../../types/api'
import { AuthCard } from './AuthCard'
import { AuthLink } from './AuthLink'
import { useAuth } from './AuthContext'
import { FormAlert } from './FormAlert'
import { useAuthForm } from './useAuthForm'

const goalOptions: SelectOption[] = [
  { value: 'gain_muscle', label: 'Ganhar massa muscular' },
  { value: 'lose_weight', label: 'Emagrecer' },
  { value: 'improve_conditioning', label: 'Melhorar o condicionamento físico' },
  { value: 'maintain_health', label: 'Manter a saúde' },
]

const initialValues: RegisterPayload = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  goal: '',
}

export function RegisterPage() {
  const { register } = useAuth()
  const { errors, formError, submitting, field, handleSubmit } = useAuthForm(initialValues, register)

  return (
    <AuthCard
      title="Crie sua conta"
      subtitle="Preencha seus dados abaixo para começar."
      onSubmit={handleSubmit}
      footer={
        <>
          Já tem uma conta? <AuthLink to="/login">Entrar</AuthLink>
        </>
      }
    >
      <FormField label="Nome completo" icon={User} error={errors.name}>
        {(control) => <Input {...control} {...field('name')} placeholder="Digite seu nome completo" autoComplete="name" />}
      </FormField>
      <FormField label="E-mail" icon={Mail} error={errors.email}>
        {(control) => (
          <Input {...control} {...field('email')} type="email" placeholder="Digite seu e-mail" autoComplete="email" />
        )}
      </FormField>
      <FormField label="Senha" icon={Lock} error={errors.password}>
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
      <FormField label="Objetivo" icon={Target} error={errors.goal}>
        {(control) => (
          <Select {...control} {...field('goal')} placeholder="Selecione seu objetivo" options={goalOptions} />
        )}
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <Button type="submit" size="lg" fullWidth loading={submitting} className="mt-2">
        Cadastrar
      </Button>
    </AuthCard>
  )
}
