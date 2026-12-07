import { useState } from 'react'
import { BodyMeasurementForm } from './BodyMeasurementForm'
import {
  Activity,
  BarChart3,
  Calculator,
  Dumbbell,
  Ruler,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { TrendBadge, type TrendDirection } from '../../components/ui/TrendBadge'
import { formatDateShort, formatNumber, formatSigned } from '../../lib/format'
import type { BodyMeasurement, ChangeValue } from '../../types/api'
import {
  useBodyMeasurements,
  useEvolutionOverview,
  useMonthlyPerformance,
  useWeightChart,
  useWorkoutFrequency,
} from './api'

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatMonthLabel(month: string): string {
  // month is "2024-12" format
  const [yearStr, monthStr] = month.split('-')
  const year = parseInt(yearStr, 10)
  const monthIndex = parseInt(monthStr, 10) - 1
  const date = new Date(year, monthIndex, 1)
  const shortMonth = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
    .format(date)
    .replace('.', '')
  const shortYear = yearStr.slice(-2)
  return `${shortMonth}/${shortYear}`
}

function trendDirection(change: ChangeValue, _positive: 'up' | 'down'): TrendDirection {
  if (change.absolute === 0) return 'neutral'
  const increased = change.absolute > 0
  return increased ? 'up' : 'down'
}

function trendValue(change: ChangeValue, unit: string): string {
  return `${formatSigned(change.absolute, 1, unit)} (${formatSigned(change.percent, 1)}%)`
}

// ── ChartCard wrapper ─────────────────────────────────────────────────────────

function ChartCard({
  title,
  periodLabel,
  children,
}: {
  title: string
  periodLabel: string
  children: React.ReactNode
}) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-text-strong">{title}</h3>
        <span className="rounded-full border border-border px-3 py-1 text-caption text-text-muted">
          {periodLabel}
        </span>
      </div>
      {children}
    </Card>
  )
}

// ── Custom tooltips ───────────────────────────────────────────────────────────

function WeightTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: { date: string } }> }) {
  if (!active || !payload?.length) return null
  const point = payload[0]
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-raised text-caption">
      <p className="font-medium text-text-strong">{formatNumber(point.value, 1)} kg</p>
      <p className="text-text-muted">{formatDateShort(point.payload.date)}</p>
    </div>
  )
}

function FrequencyTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number }> }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-raised text-caption">
      <p className="font-medium text-text-strong">{payload[0].value} treino(s)</p>
    </div>
  )
}

function PerformanceTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-raised text-caption space-y-1">
      {label && <p className="font-semibold text-text-strong">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {formatNumber(p.value, 0)}
        </p>
      ))}
    </div>
  )
}

// ── Highlight item in Resumo do período ──────────────────────────────────────

function HighlightItem({
  icon: Icon,
  title,
  description,
  value,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>
  title: string
  description: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text-strong">{title}</p>
        <p className="text-caption text-text-muted">{description}</p>
      </div>
      <div className="shrink-0 text-sm font-semibold text-text-strong">{value}</div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function EvolutionPage() {
  const [assessmentOpen, setAssessmentOpen] = useState(false)
  const [editingMeasurement, setEditingMeasurement] = useState<BodyMeasurement | null>(null)
  const { data: overview, isLoading: overviewLoading } = useEvolutionOverview('3m')
  const { data: weightChart, isLoading: weightLoading } = useWeightChart('3m')
  const { data: workoutFreq, isLoading: freqLoading } = useWorkoutFrequency('4w')
  const { data: monthlyPerf, isLoading: perfLoading } = useMonthlyPerformance('3m')
  const { data: measurements, isLoading: measurementsLoading } = useBodyMeasurements()

  const isLoading =
    overviewLoading || weightLoading || freqLoading || perfLoading || measurementsLoading

  const hasData = measurements && measurements.length > 0

  const goalType = overview?.primary_goal_type ?? null

  // For weight: lose_weight/lose_fat goals → decrease is positive ('up' arrow)
  // For other goals → increase is positive ('up' arrow)
  const weightPositive: 'up' | 'down' =
    goalType === 'lose_weight' || goalType === 'lose_fat' ? 'down' : 'up'

  const current = overview?.current
  const changes = overview?.changes

  // Build trend for each StatCard
  function buildTrend(
    change: ChangeValue | null | undefined,
    unit: string,
    positive: 'up' | 'down',
  ) {
    if (!change) return undefined
    return {
      direction: trendDirection(change, positive),
      value: trendValue(change, unit),
      label: 'vs. início',
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Minha Evolução"
        icon={BarChart3}
        subtitle="Acompanhe seus indicadores, desempenho e histórico de avaliações em um só lugar."
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAssessmentOpen(true)}
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          + Nova avaliação
        </button>
      </div>

      {assessmentOpen && (
        <BodyMeasurementForm
          onClose={() => setAssessmentOpen(false)}
        />
      )}


      {editingMeasurement && (
        <BodyMeasurementForm
          key={editingMeasurement.id}
          measurement={editingMeasurement}
          onClose={() => setEditingMeasurement(null)}
        />
      )}

      {isLoading && (
        <p className="text-sm text-text-muted animate-pulse">Carregando dados...</p>
      )}

      {!isLoading && !hasData && (
        <Card className="py-16 text-center">
          <p className="text-text-muted">Registre sua primeira avaliação corporal.</p>
        </Card>
      )}

      {!isLoading && hasData && (
        <>
          {/* ── StatCards ──────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard
              icon={Scale}
              label="Peso atual"
              value={current?.weight_kg != null ? `${formatNumber(current.weight_kg, 1)} kg` : '—'}
              trend={buildTrend(changes?.weight_kg, 'kg', weightPositive)}
            />
            <StatCard
              icon={Ruler}
              label="Cintura"
              value={current?.waist_cm != null ? `${formatNumber(current.waist_cm, 1)} cm` : '—'}
              trend={buildTrend(changes?.waist_cm, 'cm', 'down')}
            />
            <StatCard
              icon={Dumbbell}
              label="Braço"
              value={current?.arm_cm != null ? `${formatNumber(current.arm_cm, 1)} cm` : '—'}
              trend={buildTrend(changes?.arm_cm, 'cm', 'up')}
            />
            <StatCard
              icon={Activity}
              label="Coxa"
              value={current?.thigh_cm != null ? `${formatNumber(current.thigh_cm, 1)} cm` : '—'}
              trend={buildTrend(changes?.thigh_cm, 'cm', 'down')}
            />
            <StatCard
              icon={Calculator}
              label="IMC"
              value={current?.bmi != null ? formatNumber(current.bmi, 1) : '—'}
              trend={buildTrend(changes?.bmi, '', 'down')}
            />
          </div>

          {/* ── Charts ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-12 gap-4">
            {/* Weight chart */}
            <div className="col-span-12 md:col-span-4">
              <ChartCard title="Evolução do peso" periodLabel="Últimos 3 meses">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={weightChart ?? []}
                      margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10 }}
                        tickFormatter={(v: string) => {
                          const d = new Date(
                            parseInt(v.slice(0, 4), 10),
                            parseInt(v.slice(5, 7), 10) - 1,
                            parseInt(v.slice(8, 10), 10),
                          )
                          return `${d.getDate()}/${d.getMonth() + 1}`
                        }}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        dataKey="weight_kg"
                        tick={{ fontSize: 10 }}
                        tickFormatter={(v: number) => `${formatNumber(v, 1)}`}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip content={<WeightTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="weight_kg"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fill="url(#weightGradient)"
                        dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            {/* Workout frequency */}
            <div className="col-span-12 md:col-span-4">
              <ChartCard title="Frequência de treinos" periodLabel="Últimas 4 semanas">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={workoutFreq ?? []}
                      margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis
                        dataKey="label_index"
                        tick={{ fontSize: 10 }}
                        tickFormatter={(v: number) => `Sem ${v}`}
                      />
                      <YAxis
                        tick={{ fontSize: 10 }}
                        domain={[0, 5]}
                        ticks={[0, 1, 2, 3, 4, 5]}
                        allowDecimals={false}
                      />
                      <Tooltip content={<FrequencyTooltip />} />
                      <Bar
                        dataKey="workouts"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            {/* Monthly performance */}
            <div className="col-span-12 md:col-span-4">
              <ChartCard title="Desempenho mensal" periodLabel="Últimos 3 meses">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={monthlyPerf ?? []}
                      margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 10 }}
                        tickFormatter={formatMonthLabel}
                      />
                      <YAxis yAxisId="left" tick={{ fontSize: 10 }} allowDecimals={false} />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tick={{ fontSize: 10 }}
                        tickFormatter={(v: number) => `${formatNumber(v, 0)}`}
                      />
                      <Tooltip content={<PerformanceTooltip />} />
                      <Legend
                        wrapperStyle={{ fontSize: '10px' }}
                        formatter={(value: string) =>
                          value === 'workouts' ? 'Treinos realizados' : 'Volume total (kg)'
                        }
                      />
                      <Bar
                        yAxisId="left"
                        dataKey="workouts"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="volume_kg"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={{ r: 4, fill: '#10b981' }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          </div>

          {/* ── Histórico + Resumo ──────────────────────────────────────── */}
          <div className="grid grid-cols-12 gap-4">
            {/* Histórico de avaliações */}
            <div className="col-span-12 lg:col-span-8">
              <Card className="overflow-hidden p-0">
                <div className="border-b border-border px-6 py-4">
                  <h3 className="text-sm font-semibold text-text-strong">
                    Histórico de avaliações
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-surface-muted text-left text-caption font-semibold text-text-muted">
                        <th className="px-6 py-3">Data</th>
                        <th className="px-4 py-3 text-right">Peso (kg)</th>
                        <th className="px-4 py-3 text-right">Cintura (cm)</th>
                        <th className="px-4 py-3 text-right">Braço (cm)</th>
                        <th className="px-4 py-3 text-right">Coxa (cm)</th>
                        <th className="px-4 py-3 text-right">IMC</th>
                        <th className="px-4 py-3 text-right">Variação de peso</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {measurements.map((m: BodyMeasurement) => (
                        <MeasurementRow
                      key={m.id}
                      measurement={m}
                      onEdit={setEditingMeasurement}
                    />
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            {/* Resumo do período */}
            <div className="col-span-12 lg:col-span-4">
              <Card className="flex flex-col gap-5">
                <h3 className="text-sm font-semibold text-text-strong">Resumo do período</h3>
                <HighlightItem
                  icon={Scale}
                  title="Variação de peso"
                  description="Comparado ao início do período"
                  value={
                    changes?.weight_kg != null
                      ? formatSigned(changes.weight_kg.absolute, 1, 'kg')
                      : '—'
                  }
                />
                <HighlightItem
                  icon={Ruler}
                  title="Redução cintura"
                  description="Medida da cintura"
                  value={
                    changes?.waist_cm != null
                      ? formatSigned(changes.waist_cm.absolute, 1, 'cm')
                      : '—'
                  }
                />
                <HighlightItem
                  icon={Dumbbell}
                  title="Ganho braço"
                  description="Circunferência do braço"
                  value={
                    changes?.arm_cm != null
                      ? formatSigned(changes.arm_cm.absolute, 1, 'cm')
                      : '—'
                  }
                />
                <HighlightItem
                  icon={Activity}
                  title="Frequência média"
                  description="Treinos por semana"
                  value={
                    overview != null
                      ? `${formatNumber(overview.average_weekly_workouts, 1)}x/sem`
                      : '—'
                  }
                />
                <HighlightItem
                  icon={overview?.performance_change_percent != null &&
                    overview.performance_change_percent >= 0
                    ? TrendingUp
                    : TrendingDown}
                  title="Evolução desempenho"
                  description="Volume de treino vs. início"
                  value={
                    overview?.performance_change_percent != null
                      ? formatSigned(overview.performance_change_percent, 1, '%')
                      : '—'
                  }
                />
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ── MeasurementRow ────────────────────────────────────────────────────────────

function MeasurementRow({
  measurement: m,
  onEdit,
}: {
  measurement: BodyMeasurement
  onEdit: (measurement: BodyMeasurement) => void
}) {
  const isLatest = m.is_latest

  return (
    <tr
      className={
        isLatest
          ? 'border-b border-border border-l-2 border-l-primary-500 bg-primary-50'
          : 'border-b border-border hover:bg-surface-muted/50'
      }
    >
      <td className="px-6 py-3 font-medium text-text-strong">
        {formatDateShort(m.measured_at)}
        {isLatest && (
          <span className="ml-2 rounded-full bg-primary-500 px-2 py-0.5 text-[10px] font-semibold text-white">
            atual
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-right tabular-nums text-text">
        {formatNumber(m.weight_kg, 1)}
      </td>
      <td className="px-4 py-3 text-right tabular-nums text-text">
        {m.waist_cm != null ? formatNumber(m.waist_cm, 1) : '—'}
      </td>
      <td className="px-4 py-3 text-right tabular-nums text-text">
        {m.arm_cm != null ? formatNumber(m.arm_cm, 1) : '—'}
      </td>
      <td className="px-4 py-3 text-right tabular-nums text-text">
        {m.thigh_cm != null ? formatNumber(m.thigh_cm, 1) : '—'}
      </td>
      <td className="px-4 py-3 text-right tabular-nums text-text">
        {m.bmi != null ? formatNumber(m.bmi, 1) : '—'}
      </td>
      <td className="px-4 py-3 text-right">
        {m.weight_change == null ? (
          <span className="text-text-muted text-caption">— (avaliação inicial)</span>
        ) : (
          <TrendBadge
            direction={trendDirection(m.weight_change, 'down')}
            value={formatSigned(m.weight_change.absolute, 1, 'kg')}
            label={`(${formatSigned(m.weight_change.percent, 1)}%)`}
          />
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <button
          type="button"
          onClick={() => onEdit(m)}
          className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
        >
          Editar / Excluir
        </button>
      </td>
    </tr>
  )
}
