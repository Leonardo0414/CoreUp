import {
  Apple,
  BarChart3,
  BicepsFlexed,
  Bell,
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Crown,
  Droplet,
  Flame,
  Layers,
  Lock,
  Mail,
  Pencil,
  Play,
  Plus,
  ShieldCheck,
  SlidersVertical,
  Target,
  TrendingUp,
  User,
  Utensils,
  Wheat,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Divider } from '../../components/ui/Divider'
import { FormField } from '../../components/ui/FormField'
import { IconTile } from '../../components/ui/IconTile'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { Select } from '../../components/ui/Select'
import { StatCard } from '../../components/ui/StatCard'
import { TrendBadge } from '../../components/ui/TrendBadge'
import type { IconComponent } from '../../components/ui/styles'
import { WorkoutIcon } from '../../components/ui/WorkoutIcon'

const goalOptions = [
  { value: 'gain_muscle', label: 'Ganhar massa muscular' },
  { value: 'lose_weight', label: 'Emagrecer' },
  { value: 'conditioning', label: 'Melhorar o condicionamento físico' },
  { value: 'maintain_health', label: 'Manter a saúde' },
]

type ProfileTab = 'dados' | 'objetivos' | 'plano' | 'notificacoes' | 'seguranca' | 'preferencias'

const profileTabs = [
  { value: 'dados', label: 'Meus dados', icon: User },
  { value: 'objetivos', label: 'Objetivos', icon: Target },
  { value: 'plano', label: 'Plano atual', icon: Layers },
  { value: 'notificacoes', label: 'Notificações', icon: Bell },
  { value: 'seguranca', label: 'Segurança', icon: ShieldCheck },
  { value: 'preferencias', label: 'Preferências', icon: SlidersVertical },
] satisfies { value: ProfileTab; label: string; icon: IconComponent }[]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold text-text">{title}</h2>
      {children}
    </section>
  )
}

export function DevUiPage() {
  const [profileTab, setProfileTab] = useState<ProfileTab>('dados')
  const [planningTab, setPlanningTab] = useState('calendario')

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-6 md:px-8">
      <Section title="PageHeader">
        <PageHeader
          title="Olá, Tainara!"
          titleAddon={<span aria-hidden>👋</span>}
          subtitle="Vamos continuar sua evolução? Hoje é mais um passo para a sua melhor versão."
        />
        <PageHeader
          title="Alimentação"
          titleAddon={<Apple size={40} strokeWidth={1.75} className="text-success-500" aria-hidden />}
          subtitle="Acompanhe suas calorias, macronutrientes e refeições do dia."
          action={
            <Button icon={Plus} size="lg">
              Registrar refeição
            </Button>
          }
        />
        <PageHeader
          title="Planejamento / Calendário"
          icon={Calendar}
          subtitle="Organize seus treinos, refeições e descanso da semana."
          action={<Button icon={CalendarPlus}>Planejar semana</Button>}
        />
      </Section>

      <Section title="StatCard">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={WorkoutIcon} label="Treinos na semana" value="4 / 5" progress={{ value: 80, caption: '80% da meta' }} />
          <StatCard
            icon={Flame}
            label="Kcal média diária"
            value="2.150 kcal"
            trend={{ direction: 'up', value: '+6%', label: 'vs. semana anterior' }}
          />
          <StatCard
            icon={TrendingUp}
            label="Evolução do mês"
            value="+2,8%"
            trend={{ direction: 'up', value: '+2,8%', label: 'no peso corporal' }}
          />
          <StatCard
            icon={Calendar}
            label="Dias de constância"
            value="18 dias"
            trend={{ direction: 'up', value: '+4 dias', label: 'vs. mês anterior' }}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <StatCard icon={Utensils} label="Consumidas hoje" value="2.150 kcal" progress={{ value: 80, caption: '80% da meta' }} />
          <StatCard icon={Target} label="Meta diária" value="2.700 kcal" />
          <StatCard icon={TrendingUp} label="% da meta" value="80%" trend={{ direction: 'up', value: '+4 pp', label: 'vs. ontem' }} />
        </div>
      </Section>

      <Section title="Card">
        <div className="grid gap-5 md:grid-cols-3">
          <Card>Card padrão</Card>
          <Card variant="selected">Card selecionado</Card>
          <Card variant="muted">Card muted</Card>
        </div>
      </Section>

      <Section title="Badge e TrendBadge">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="primary">Hoje</Badge>
          <Badge variant="primary">450 kcal</Badge>
          <Badge variant="neutral" icon={Target}>
            Plano: Hipertrofia
          </Badge>
          <Badge variant="neutral">Em 2 dias</Badge>
          <Badge variant="success">Meta principal</Badge>
          <Badge variant="warning" icon={Crown} size="md">
            Usuária CoreUp Premium
          </Badge>
          <Badge variant="tag-group">Peitoral • Tríceps • Ombro</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <TrendBadge direction="up" value="+6%" label="vs. semana anterior" />
          <TrendBadge direction="up" value="+4 dias" />
          <TrendBadge direction="down" value="-0,6 kg" />
          <TrendBadge direction="check" value="Na meta" />
          <TrendBadge direction="neutral" value="—" label="(avaliação inicial)" />
        </div>
      </Section>

      <Section title="ProgressBar e ProgressRing">
        <Card className="flex flex-col gap-4">
          <ProgressBar value={80} label="Treinos na semana" caption="80% da meta" />
          <ProgressBar value={38} label="Proteínas" size="sm" />
        </Card>
        <Card className="flex flex-wrap items-center gap-10">
          <ProgressRing value={80} display="80%" caption="da meta semanal" label="80% da meta semanal" />
          <ProgressRing value={80} display="2.150" unit="kcal" caption="total do dia" label="2.150 kcal total do dia" size={236} strokeWidth={30} />
        </Card>
      </Section>

      <Section title="IconTile">
        <div className="flex flex-wrap items-center gap-3">
          <IconTile icon={WorkoutIcon} />
          <IconTile icon={Apple} tone="success" />
          <IconTile icon={Droplet} tone="cardio" />
          <IconTile icon={Wheat} tone="carb" />
          <IconTile icon={BicepsFlexed} size={48} />
          <IconTile icon={BarChart3} size={40} />
        </div>
      </Section>

      <Section title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={Play} size="lg">
            Iniciar treino
          </Button>
          <Button variant="outline" icon={Pencil}>
            Editar perfil
          </Button>
          <Button variant="outline" icon={Pencil} size="sm">
            Editar metas
          </Button>
          <Button variant="ghost">Sair</Button>
          <Button variant="icon" size="sm" icon={ChevronLeft} aria-label="Mês anterior" />
          <Button variant="icon" size="sm" icon={ChevronRight} aria-label="Próximo mês" />
          <Button disabled>Desabilitado</Button>
          <Button loading>Cadastrar</Button>
        </div>
      </Section>

      <Section title="SegmentedTabs">
        <SegmentedTabs label="Seções do perfil" items={profileTabs} value={profileTab} onChange={setProfileTab} />
        <SegmentedTabs
          label="Seções do planejamento"
          className="w-fit"
          items={[
            { value: 'calendario', label: 'Calendário', icon: Calendar },
            { value: 'rotina', label: 'Minha rotina', icon: WorkoutIcon },
            { value: 'metas', label: 'Metas e Objetivos', icon: Target },
          ]}
          value={planningTab}
          onChange={setPlanningTab}
        />
      </Section>

      <Section title="Formulário (Cadastro)">
        <Card variant="raised" padding="lg" className="flex max-w-2xl flex-col gap-5">
          <FormField label="Nome completo" icon={User}>
            {(control) => <Input {...control} placeholder="Digite seu nome completo" autoComplete="name" />}
          </FormField>
          <FormField label="E-mail" icon={Mail}>
            {(control) => <Input {...control} type="email" placeholder="Digite seu e-mail" autoComplete="email" />}
          </FormField>
          <FormField label="Senha" icon={Lock}>
            {(control) => <PasswordInput {...control} placeholder="Crie uma senha" autoComplete="new-password" />}
          </FormField>
          <FormField label="Confirmar senha" icon={Lock} error="A confirmação de senha não confere.">
            {(control) => <PasswordInput {...control} placeholder="Repita sua senha" autoComplete="new-password" />}
          </FormField>
          <FormField label="Objetivo" icon={Target}>
            {(control) => (
              <Select {...control} required defaultValue="" placeholder="Selecione seu objetivo" options={goalOptions} />
            )}
          </FormField>
          <Button size="lg" fullWidth type="submit">
            Cadastrar
          </Button>
          <Divider />
          <p className="text-center text-body text-text">
            Já tem uma conta?{' '}
            <a href="/login" className="font-semibold text-primary-500 hover:underline">
              Entrar
            </a>
          </p>
        </Card>
      </Section>

      <Section title="Divider">
        <Card className="flex h-20 items-center gap-6">
          <span>Tainara Klaus</span>
          <Divider orientation="vertical" />
          <span>tainara.klaus@coreup.com</span>
        </Card>
      </Section>
    </main>
  )
}
