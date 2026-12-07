import { SecurityForm, PreferencesForm } from './ProfileForms'
import { ProfileEditForm } from './ProfileForms'
import {
  ChevronDown,
  Crown,
  Infinity,
  Pencil,
  Star,
  Target,
  User,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { cn } from '../../lib/cn'
import { formatDateLong } from '../../lib/format'
import { getValidationErrors } from '../../lib/api'
import type { Gender, Goal, GoalType, Profile } from '../../types/api'
import { useAddMeasurement, useGoals, useProfile } from './api'

// ── Helpers ───────────────────────────────────────────────────────────────────

function translateGender(gender: Gender): string {
  const map: Record<Gender, string> = {
    female: 'Feminino',
    male: 'Masculino',
    not_informed: 'Não informado',
  }
  return map[gender]
}

function goalTypeLabel(type: GoalType): string {
  const map: Record<GoalType, string> = {
    gain_muscle: 'Ganhar músculo',
    lose_weight: 'Perder peso',
    lose_fat: 'Perder gordura',
    improve_conditioning: 'Melhorar condicionamento',
    maintain_health: 'Manter saúde',
    custom: 'Meta personalizada',
  }
  return map[type]
}

// ── BmiScale ──────────────────────────────────────────────────────────────────

type BmiScaleProps = { bmi: number; category: string | null }

function BmiScale({ bmi, category }: BmiScaleProps) {
  const bmiPercent = Math.min(100, Math.max(0, ((bmi - 15) / 20) * 100))

  const categoryLabel: Record<string, string> = {
    underweight: 'Abaixo do peso',
    normal: 'Peso normal',
    overweight: 'Sobrepeso',
    obese: 'Obesidade',
  }

  return (
    <div className="mt-4">
      <div className="relative h-4 overflow-hidden rounded-full">
        <div className="flex h-full w-full">
          <div className="h-full bg-blue-200" style={{ width: '17.5%' }} />
          <div className="h-full bg-green-400" style={{ width: '32%' }} />
          <div className="h-full bg-yellow-400" style={{ width: '25%' }} />
          <div className="h-full bg-red-400" style={{ width: '25.5%' }} />
        </div>
        <div
          className="absolute top-0 h-full w-1 -translate-x-1/2 rounded bg-text-strong shadow"
          style={{ left: `${bmiPercent}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-caption text-text-muted">
        <span>Abaixo do peso</span>
        <span>Normal</span>
        <span>Sobrepeso</span>
        <span>Obesidade</span>
      </div>
      {category && (
        <p className="mt-2 text-sm font-medium text-text-strong">
          Classificação atual:{' '}
          <span className="text-primary-600">{categoryLabel[category] ?? category}</span>
        </p>
      )}
    </div>
  )
}

// ── GoalItem ──────────────────────────────────────────────────────────────────

function GoalItem({ goal }: { goal: Goal }) {
  const hasLabel = goal.is_primary || Boolean(goal.due_date) || goal.is_continuous

  return (
    <div className="flex items-start gap-3 border-b border-border py-3 last:border-b-0">
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-500">
        {goal.type === 'custom' ? (
          <Star size={16} aria-hidden />
        ) : (
          <Target size={16} aria-hidden />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <span className="text-sm font-medium text-text-strong">{goal.title}</span>
        <div className="flex flex-wrap gap-1.5">
          {goal.is_primary && (
            <Badge variant="primary">☆ Meta principal</Badge>
          )}
          {goal.due_date && (
            <Badge variant="warning">Até {formatDateLong(goal.due_date)}</Badge>
          )}
          {goal.is_continuous && (
            <Badge variant="success">
              <Infinity size={12} className="mr-1" aria-hidden />
              Contínuo
            </Badge>
          )}
          {!hasLabel && (
            <Badge variant="neutral">{goalTypeLabel(goal.type)}</Badge>
          )}
        </div>
      </div>
    </div>
  )
}

// ── MeasureModal ──────────────────────────────────────────────────────────────

type MeasureFormState = {
  weight_kg: string
  height_m: string
  waist_cm: string
  arm_cm: string
  thigh_cm: string
  measured_at: string
}

function MeasureModal({ onClose }: { onClose: () => void }) {
  const addMeasurement = useAddMeasurement()
  const today = new Date().toISOString().slice(0, 10)

  const [form, setForm] = useState<MeasureFormState>({
    weight_kg: '',
    height_m: '',
    waist_cm: '',
    arm_cm: '',
    thigh_cm: '',
    measured_at: today,
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  function handleChange(field: keyof MeasureFormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: '' }))
  }

  async function handleSubmit(e: React.FormEvent) {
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
        height_m: form.height_m ? parseFloat(form.height_m) : undefined,
        waist_cm: form.waist_cm ? parseFloat(form.waist_cm) : undefined,
        arm_cm: form.arm_cm ? parseFloat(form.arm_cm) : undefined,
        thigh_cm: form.thigh_cm ? parseFloat(form.thigh_cm) : undefined,
        measured_at: form.measured_at,
      })
      onClose()
    } catch (err) {
      const ve = getValidationErrors(err)
      if (ve) {
        setFieldErrors(ve)
      } else {
        setSubmitError('Erro ao salvar. Tente novamente.')
      }
    }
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
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Peso (kg)" error={fieldErrors.weight_kg}>
              {(ctrl) => (
                <Input
                  {...ctrl}
                  type="number"
                  step="0.1"
                  placeholder="ex: 70.5"
                  value={form.weight_kg}
                  onChange={(e) => handleChange('weight_kg', e.target.value)}
                />
              )}
            </FormField>

            <FormField label="Altura (m)" error={fieldErrors.height_m}>
              {(ctrl) => (
                <Input
                  {...ctrl}
                  type="number"
                  step="0.01"
                  placeholder="ex: 1.70"
                  value={form.height_m}
                  onChange={(e) => handleChange('height_m', e.target.value)}
                />
              )}
            </FormField>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Cintura (cm)" error={fieldErrors.waist_cm}>
              {(ctrl) => (
                <Input
                  {...ctrl}
                  type="number"
                  step="0.1"
                  placeholder="ex: 80"
                  value={form.waist_cm}
                  onChange={(e) => handleChange('waist_cm', e.target.value)}
                />
              )}
            </FormField>

            <FormField label="Braço (cm)" error={fieldErrors.arm_cm}>
              {(ctrl) => (
                <Input
                  {...ctrl}
                  type="number"
                  step="0.1"
                  placeholder="ex: 35"
                  value={form.arm_cm}
                  onChange={(e) => handleChange('arm_cm', e.target.value)}
                />
              )}
            </FormField>

            <FormField label="Coxa (cm)" error={fieldErrors.thigh_cm}>
              {(ctrl) => (
                <Input
                  {...ctrl}
                  type="number"
                  step="0.1"
                  placeholder="ex: 55"
                  value={form.thigh_cm}
                  onChange={(e) => handleChange('thigh_cm', e.target.value)}
                />
              )}
            </FormField>
          </div>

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

          {submitError && (
            <p className="text-sm text-danger-600">{submitError}</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" fullWidth onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" fullWidth loading={addMeasurement.isPending}>
              Salvar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── InfoRow ───────────────────────────────────────────────────────────────────

function InfoRow({ label, value, hasChevron = false }: { label: string; value: string; hasChevron?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-3 last:border-b-0">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm text-text-muted">{label}</span>
        <span className="font-medium text-text-strong">{value}</span>
      </div>
      <button
        type="button"
        disabled
        className="flex size-8 shrink-0 items-center justify-center rounded-md text-text-muted opacity-50"
        aria-label={`Editar ${label}`}
      >
        {hasChevron ? (
          <ChevronDown size={16} aria-hidden />
        ) : (
          <Pencil size={16} aria-hidden />
        )}
      </button>
    </div>
  )
}

// ── MeasureTile ───────────────────────────────────────────────────────────────

function MeasureTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-primary-50 p-3 text-center">
      <span className="text-xs text-text-muted">{label}</span>
      <span className="mt-1 text-lg font-bold text-text-strong">{value}</span>
    </div>
  )
}

// ── ProfileHeroCard ───────────────────────────────────────────────────────────

function ProfileHeroCard({
  profile,
  onEdit,
}: {
  profile: Profile
  onEdit: () => void
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-r from-primary-50 to-white p-6 shadow-card">
      <div className="flex items-center gap-5">
        <div className="relative shrink-0">
          <Avatar name={profile.name} src={profile.avatar_url} size={48} className="!size-[72px] !text-xl" />
          {profile.is_premium && (
            <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-warning-50 shadow">
              <Crown size={14} className="text-yellow-500" aria-hidden />
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1.5">
          <h2 className="text-h2 font-bold text-text-strong">{profile.name}</h2>
          <p className="text-sm text-text-muted">{profile.email}</p>
          {profile.is_premium && (
            <Badge variant="warning" icon={Crown}>
              Usuária CoreUp Premium
            </Badge>
          )}
        </div>

        <div className="hidden shrink-0 items-center justify-center sm:flex" aria-hidden>
          <User size={96} strokeWidth={1} className="text-primary-100" />
        </div>
      </div>

      <div className="mt-5">
        <Button variant="outline" size="sm" onClick={onEdit}>
          Editar perfil
        </Button>
      </div>
    </div>
  )
}

// ── MeusDadosTab ──────────────────────────────────────────────────────────────

function MeusDadosTab({ profile }: { profile: Profile }) {
  const birthValue = profile.birth_date
    ? `${formatDateLong(profile.birth_date)}${profile.age != null ? ` (${profile.age} anos)` : ''}`
    : '—'

  return (
    <Card>
      <div className="mb-4">
        <h3 className="font-semibold text-text-strong">Meus dados</h3>
        <p className="text-sm text-text-muted">Seus dados pessoais e de contato na CoreUp.</p>
      </div>
      <InfoRow label="Nome completo" value={profile.name} />
      <InfoRow label="E-mail" value={profile.email} />
      <InfoRow label="Data de nascimento" value={birthValue} />
      <InfoRow label="Gênero" value={translateGender(profile.gender)} hasChevron />
      <InfoRow label="Localização" value={profile.location ?? '—'} />
    </Card>
  )
}

// ── MetasCard ─────────────────────────────────────────────────────────────────

function MetasCard({ goals }: { goals: Goal[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-text-strong">Metas principais</h3>
          <p className="text-sm text-text-muted">Seus objetivos de curto e longo prazo na CoreUp.</p>
        </div>
        <Button variant="outline" size="sm" disabled>
          Editar metas
        </Button>
      </div>

      {goals.length === 0 ? (
        <p className="py-4 text-center text-sm text-text-muted">Nenhuma meta cadastrada.</p>
      ) : (
        <div>
          {goals.slice(0, 3).map((goal) => (
            <GoalItem key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </Card>
  )
}

// ── MedidasCard ───────────────────────────────────────────────────────────────

function MedidasCard({ profile, onOpenModal }: { profile: Profile; onOpenModal: () => void }) {
  const m = profile.measurements

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-text-strong">Minhas medidas</h3>
          <p className="text-sm text-text-muted">
            Acompanhe suas principais medidas e a classificação do seu IMC.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onOpenModal}>
          Atualizar medidas
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <MeasureTile label="Peso" value={m.weight_kg != null ? `${m.weight_kg} kg` : '—'} />
        <MeasureTile label="Altura" value={m.height_m != null ? `${m.height_m} m` : '—'} />
        <MeasureTile label="IMC" value={m.bmi != null ? String(m.bmi) : '—'} />
      </div>

      {m.bmi != null && (
        <BmiScale bmi={m.bmi} category={m.bmi_category} />
      )}
    </Card>
  )
}

// ── ObjetivosTab ──────────────────────────────────────────────────────────────

function ObjetivosTab({ goals }: { goals: Goal[] }) {
  return (
    <Card>
      <div className="mb-4">
        <h3 className="font-semibold text-text-strong">Objetivos</h3>
        <p className="text-sm text-text-muted">Todas as suas metas cadastradas na CoreUp.</p>
      </div>

      {goals.length === 0 ? (
        <p className="py-4 text-center text-sm text-text-muted">Nenhuma meta cadastrada.</p>
      ) : (
        <div>
          {goals.map((goal) => (
            <GoalItem key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </Card>
  )
}

// ── EmBreve ───────────────────────────────────────────────────────────────────

function EmBreve({ label }: { label: string }) {
  return (
    <Card>
      <p className="py-8 text-center text-sm text-text-muted">
        <span className="font-medium text-text-strong">{label}</span> — Em breve.
      </p>
    </Card>
  )
}

// ── Tab types ─────────────────────────────────────────────────────────────────

type TabValue =
  | 'meus-dados'
  | 'objetivos'
  | 'plano-atual'
  | 'notificacoes'
  | 'seguranca'
  | 'preferencias'

const TAB_ITEMS: Array<{ value: TabValue; label: string }> = [
  { value: 'meus-dados', label: 'Meus dados' },
  { value: 'objetivos', label: 'Objetivos' },
  { value: 'plano-atual', label: 'Plano atual' },
  { value: 'notificacoes', label: 'Notificações' },
  { value: 'seguranca', label: 'Segurança' },
  { value: 'preferencias', label: 'Preferências' },
]

// ── ProfilePage ───────────────────────────────────────────────────────────────

export function ProfilePage() {
  const [editProfileOpen, setEditProfileOpen] = useState(false)
  const { data: profile, isLoading: loadingProfile } = useProfile()
  const { data: goals = [], isLoading: loadingGoals } = useGoals()
  const [activeTab, setActiveTab] = useState<TabValue>('meus-dados')
  const [measureModalOpen, setMeasureModalOpen] = useState(false)

  if (loadingProfile || loadingGoals) {
    return (
      <div className="flex flex-1 items-center justify-center py-20">
        <span className="text-sm text-text-muted">Carregando perfil…</span>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex flex-1 items-center justify-center py-20">
        <span className="text-sm text-text-muted">Não foi possível carregar o perfil.</span>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-6')}>
      <PageHeader
        title="Perfil"
        subtitle="Gerencie seus dados pessoais, metas e preferências."
      />

      <ProfileHeroCard
          profile={profile}
          onEdit={() => setEditProfileOpen(true)}
        />

        {editProfileOpen && (
          <ProfileEditForm
            profile={profile}
            onClose={() => setEditProfileOpen(false)}
          />
        )}

      <SegmentedTabs
        items={TAB_ITEMS}
        value={activeTab}
        onChange={setActiveTab}
        label="Seções do perfil"
      >
        {activeTab === 'meus-dados' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MeusDadosTab profile={profile} />
            <div className="flex flex-col gap-6">
              <MetasCard goals={goals} />
              <MedidasCard profile={profile} onOpenModal={() => setMeasureModalOpen(true)} />
            </div>
          </div>
        )}

        {activeTab === 'objetivos' && (
          <div className="mt-6">
            <ObjetivosTab goals={goals} />
          </div>
        )}

        {activeTab === 'plano-atual' && (
          <div className="mt-6">
            <EmBreve label="Plano atual" />
          </div>
        )}

        {activeTab === 'notificacoes' && (
          <div className="mt-6">
            <EmBreve label="Notificações" />
          </div>
        )}

        {activeTab === 'seguranca' && (
          <div className="mt-6">
            <SecurityForm />
          </div>
        )}

        {activeTab === 'preferencias' && (
          <div className="mt-6">
            <PreferencesForm profile={profile} />
          </div>
        )}
      </SegmentedTabs>

      {measureModalOpen && (
        <MeasureModal onClose={() => setMeasureModalOpen(false)} />
      )}
    </div>
  )
}
