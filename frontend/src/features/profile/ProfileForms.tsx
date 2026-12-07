import { useState, type FormEvent } from 'react'
import type { Profile } from '../../types/api'
import {
  useUpdateProfile,
  useChangePassword,
  useUpdateSettings,
} from './api'

function ErrorMessage({ message }: { message: string }) {
  return message ? (
    <p role="alert" className="text-sm text-red-600">{message}</p>
  ) : null
}

function SuccessMessage({ show }: { show: boolean }) {
  return show ? (
    <p role="status" className="text-sm text-green-700">
      Alterações salvas com sucesso!
    </p>
  ) : null
}

export function ProfileEditForm({
  profile,
  onClose,
}: {
  profile: Profile
  onClose: () => void
}) {
  const update = useUpdateProfile()
  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [location, setLocation] = useState(profile.location ?? '')
  const [height, setHeight] = useState(
    profile.measurements.height_m?.toString() ?? ''
  )
  const [currentPassword, setCurrentPassword] = useState('')
  const [error, setError] = useState('')

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    try {
      await update.mutateAsync({
        name: name.trim(),
        ...(email.trim() !== profile.email
          ? { email: email.trim() }
          : {}),
        location: location.trim() || null,
        height_m: height ? Number(height) : null,
        ...(email.trim() !== profile.email
          ? { current_password: currentPassword }
          : {}),
      })
      onClose()
    } catch {
      setError('Não foi possível atualizar o perfil. Confira os campos e a senha atual se alterou o e-mail.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <form
        onSubmit={save}
        className="my-auto flex w-full max-w-lg flex-col gap-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-xl font-bold">Editar perfil</h2>

        <label className="flex flex-col gap-1">
          Nome completo
          <input
            required minLength={3} maxLength={100}
            value={name}
            onChange={e => setName(e.target.value)}
            className="rounded-lg border p-2"
          />
        </label>

        <label className="flex flex-col gap-1">
          E-mail
          <input
            type="email" required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="rounded-lg border p-2"
          />
        </label>

        {email.trim() !== profile.email && (
          <label className="flex flex-col gap-1">
            Senha atual para confirmar a troca de e-mail
            <input
              type="password" required
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              className="rounded-lg border p-2"
            />
          </label>
        )}

        <label className="flex flex-col gap-1">
          Localização
          <input
            maxLength={150}
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="rounded-lg border p-2"
          />
        </label>

        <label className="flex flex-col gap-1">
          Altura (m)
          <input
            type="number" min={1} max={2.5} step="0.01"
            value={height}
            onChange={e => setHeight(e.target.value)}
            className="rounded-lg border p-2"
          />
        </label>

        <ErrorMessage message={error} />

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={update.isPending}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
          >
            {update.isPending ? 'Salvando...' : 'Salvar alterações'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-5 py-2"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}

export function SecurityForm() {
  const changePassword = useChangePassword()
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSaved(false)

    if (password !== confirmation) {
      setError('A confirmação deve ser igual à nova senha.')
      return
    }
    if (password === current) {
      setError('A nova senha deve ser diferente da atual.')
      return
    }

    try {
      await changePassword.mutateAsync({
        current_password: current,
        password,
        password_confirmation: confirmation,
      })
      setCurrent('')
      setPassword('')
      setConfirmation('')
      setSaved(true)
    } catch {
      setError('Não foi possível alterar a senha. Confira a senha atual e os requisitos de segurança.')
    }
  }

  return (
    <form
      onSubmit={save}
      className="flex max-w-xl flex-col gap-4 rounded-xl border bg-white p-5"
    >
      <h2 className="text-xl font-bold">Alterar senha</h2>

      {[
        { label: 'Senha atual', value: current, setter: setCurrent },
        { label: 'Nova senha', value: password, setter: setPassword },
        { label: 'Confirmar nova senha', value: confirmation, setter: setConfirmation },
      ].map(field => (
        <label key={field.label} className="flex flex-col gap-1">
          {field.label}
          <input
            type="password"
            required
            minLength={field.label === 'Senha atual' ? undefined : 8}
            value={field.value}
            onChange={e => field.setter(e.target.value)}
            autoComplete={field.label === 'Senha atual' ? 'current-password' : 'new-password'}
            className="rounded-lg border p-2"
          />
        </label>
      ))}

      <ErrorMessage message={error} />
      <SuccessMessage show={saved} />

      <button
        type="submit"
        disabled={changePassword.isPending}
        className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {changePassword.isPending ? 'Alterando...' : 'Alterar senha'}
      </button>
    </form>
  )
}

export function PreferencesForm({ profile }: { profile: Profile }) {
  const update = useUpdateSettings()
  const [calories, setCalories] = useState(profile.daily_calorie_goal)
  const [workouts, setWorkouts] = useState(profile.weekly_workout_goal)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSaved(false)

    try {
      await update.mutateAsync({
        daily_calorie_goal: calories,
        weekly_workout_goal: workouts,
      })
      setSaved(true)
    } catch {
      setError('Não foi possível salvar suas preferências.')
    }
  }

  return (
    <form
      onSubmit={save}
      className="flex max-w-xl flex-col gap-4 rounded-xl border bg-white p-5"
    >
      <h2 className="text-xl font-bold">Minhas preferências</h2>

      <label className="flex flex-col gap-1">
        Meta diária de calorias (kcal)
        <input
          type="number"
          required min={1000} max={6000} step={1}
          value={calories}
          onChange={e => setCalories(Number(e.target.value))}
          className="rounded-lg border p-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        Meta semanal de treinos
        <input
          type="number"
          required min={1} max={14} step={1}
          value={workouts}
          onChange={e => setWorkouts(Number(e.target.value))}
          className="rounded-lg border p-2"
        />
      </label>

      <ErrorMessage message={error} />
      <SuccessMessage show={saved} />

      <button
        type="submit"
        disabled={update.isPending}
        className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {update.isPending ? 'Salvando...' : 'Salvar preferências'}
      </button>
    </form>
  )
}
