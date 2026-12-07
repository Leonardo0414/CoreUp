import { Dumbbell, Flame, Moon, Play, TrendingUp, Utensils, Zap } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { StatCard } from '../../components/ui/StatCard'
import { TrendBadge } from '../../components/ui/TrendBadge'
import { formatDuration, formatKcal, formatNumber, formatPercent, formatSigned } from '../../lib/format'
import type { WorkoutLevel } from '../../types/api'
import { useDashboard } from './api'

const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Seg',
  2: 'Ter',
  3: 'Qua',
  4: 'Qui',
  5: 'Sex',
  6: 'Sáb',
  7: 'Dom',
}

const LEVEL_LABELS: Record<WorkoutLevel, string> = {
  beginner: 'Iniciante',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
}

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboard()

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Olá! 👋"
          titleAddon={undefined}
          subtitle="Vamos continuar sua evolução? Hoje é mais um passo para a sua melhor versão."
        />
        <p className="text-text-muted">Carregando...</p>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Olá! 👋"
          subtitle="Vamos continuar sua evolução? Hoje é mais um passo para a sua melhor versão."
        />
        <p className="text-text-muted">Não foi possível carregar o dashboard.</p>
      </div>
    )
  }

  const { greeting_name, stats, today_workout, weekly_activity, week_summary, highlights } = data

  const chartData = weekly_activity.map((item) => ({
    name: WEEKDAY_LABELS[item.weekday] ?? String(item.weekday),
    value: item.percent,
  }))

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <PageHeader
        title={`Olá, ${greeting_name}! 👋`}
        subtitle="Vamos continuar sua evolução? Hoje é mais um passo para a sua melhor versão."
      />

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={Dumbbell}
          tone="primary"
          label="Treinos na semana"
          value={`${stats.weekly_workouts.completed} / ${stats.weekly_workouts.goal}`}
          progress={{
            value: stats.weekly_workouts.percent,
            caption: `${formatPercent(stats.weekly_workouts.percent)} da meta`,
          }}
        />
        <StatCard
          icon={Flame}
          tone="cardio"
          label="Kcal média diária"
          value={`${formatNumber(stats.average_daily_calories.value)} kcal`}
          trend={{
            direction: 'up',
            value: formatSigned(stats.average_daily_calories.change_percent, 0, '%'),
            label: 'vs. semana anterior',
          }}
        />
        <StatCard
          icon={TrendingUp}
          tone="success"
          label="Evolução do mês"
          value={formatSigned(stats.monthly_evolution.change_percent, 0, '%')}
          trend={{
            direction: 'up',
            value: formatSigned(stats.monthly_evolution.change_percent, 0, '%'),
            label: 'no peso corporal',
          }}
        />
        <StatCard
          icon={Zap}
          tone="primary"
          label="Dias de constância"
          value={`${stats.streak.days} dias`}
          trend={{
            direction: 'up',
            value: formatSigned(stats.streak.change_days),
            label: 'dias vs. mês anterior',
          }}
        />
      </div>

      {/* Middle row: today workout + weekly activity */}
      <div className="grid grid-cols-12 gap-4">
        {/* Today's workout — 7 cols */}
        <Card className="col-span-7 flex flex-col gap-4">
          {today_workout.status === 'rest' && (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <Moon size={40} className="text-text-muted" />
              <p className="text-body text-text-muted">Hoje é dia de descanso.</p>
            </div>
          )}

          {today_workout.status === 'none' && (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <Dumbbell size={40} className="text-text-muted" />
              <p className="text-body text-text-muted">Nenhum treino planejado para hoje.</p>
            </div>
          )}

          {today_workout.status === 'workout' && today_workout.workout && (() => {
            const w = today_workout.workout
            return (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-h2 font-bold text-text-strong">Seu treino de hoje</h2>
                  {today_workout.training_plan && (
                    <Badge variant="primary">Plano: {today_workout.training_plan}</Badge>
                  )}
                </div>

                <p className="text-subtitle font-semibold text-text-strong">
                  Treino {w.letter} — {w.name}
                </p>

                <div className="flex flex-wrap gap-3">
                  <Badge variant="neutral">≈ {w.estimated_minutes} min</Badge>
                  <Badge variant="neutral">{LEVEL_LABELS[w.level]}</Badge>
                  <Badge variant="neutral">{w.exercises_count} exercícios</Badge>
                </div>

                {w.description && (
                  <p className="text-body text-text-muted">{w.description}</p>
                )}

                {w.image_url && (
                  <img
                    src={w.image_url}
                    alt={`Treino ${w.letter} — ${w.name}`}
                    className="h-32 w-full rounded-md object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                  />
                )}

                <div className="mt-auto pt-2">
                  <Button
                    icon={Play}
                    disabled
                    title="Disponível em breve"
                  >
                    Iniciar treino
                  </Button>
                </div>
              </>
            )
          })()}

          {today_workout.status === 'workout' && !today_workout.workout && (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <Dumbbell size={40} className="text-text-muted" />
              <p className="text-body text-text-muted">Nenhum treino planejado para hoje.</p>
            </div>
          )}
        </Card>

        {/* Weekly activity — 5 cols */}
        <Card className="col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-h2 font-bold text-text-strong">Atividade semanal</h2>
            <span className="text-caption text-text-muted">Esta semana</span>
          </div>

          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData} barCategoryGap="20%">
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                width={36}
              />
              <Bar
                dataKey="value"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
                barSize={32}
                label={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom row: week summary + evolution highlights */}
      <div className="grid grid-cols-12 gap-4">
        {/* Week summary — 7 cols */}
        <Card className="col-span-7 flex flex-col gap-6">
          <h2 className="text-h2 font-bold text-text-strong">Resumo da semana</h2>
          <div className="flex items-center gap-6">
            <ProgressRing
              size={140}
              strokeWidth={16}
              value={week_summary.percent}
              display={formatPercent(week_summary.percent)}
              label={`${week_summary.percent}% da meta semanal`}
              caption="da meta semanal"
            />
            <ul className="flex flex-col gap-3 text-body text-text">
              <li>
                <strong className="font-bold text-text-strong">{week_summary.workouts_completed}</strong>{' '}
                treinos realizados
              </li>
              <li>
                <strong className="font-bold text-text-strong">{week_summary.workouts_planned}</strong>{' '}
                treinos planejados
              </li>
              <li>
                <strong className="font-bold text-text-strong">{formatDuration(week_summary.training_minutes)}</strong>{' '}
                de treino
              </li>
              <li>
                <strong className="font-bold text-text-strong">≈ {formatKcal(week_summary.calories_consumed)}</strong>{' '}
                gastas
              </li>
            </ul>
          </div>
        </Card>

        {/* Evolution highlights — 5 cols */}
        <Card className="col-span-5 flex flex-col gap-4">
          <h2 className="text-h2 font-bold text-text-strong">Destaques da sua evolução</h2>

          <ul className="flex flex-col gap-4">
            {/* Streak */}
            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning-50">
                <Flame size={18} className="text-warning-500" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-item font-semibold text-text-strong">Constância em alta</p>
                <p className="text-caption text-text-muted">
                  {highlights.streak_days} dias seguidos treinando
                </p>
                <TrendBadge
                  direction="up"
                  value={formatSigned(highlights.streak_change_days)}
                  label="dias"
                  className="self-start"
                />
              </div>
            </li>

            {/* Performance */}
            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50">
                <TrendingUp size={18} className="text-primary-500" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-item font-semibold text-text-strong">Evolução positiva</p>
                <p className="text-caption text-text-muted">
                  +{highlights.performance_change_percent}% no seu desempenho nos treinos
                </p>
                <TrendBadge
                  direction="up"
                  value={formatSigned(highlights.performance_change_percent, 0, '%')}
                  className="self-start"
                />
              </div>
            </li>

            {/* Nutrition */}
            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-success-50">
                <Utensils size={18} className="text-success-500" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-item font-semibold text-text-strong">Alimentação equilibrada</p>
                <p className="text-caption text-text-muted">
                  Média de {formatNumber(highlights.average_daily_calories)} kcal/dia registrada
                </p>
                {highlights.calories_on_target ? (
                  <TrendBadge direction="check" value="Na meta" className="self-start" />
                ) : (
                  <TrendBadge direction="down" value="Fora da meta" className="self-start" />
                )}
              </div>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
