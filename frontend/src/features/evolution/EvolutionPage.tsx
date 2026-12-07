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
          <EvolutionStats overview={overview} weightPositive={weightPositive} />

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-4">
              <WeightChart data={weightChart} />
            </div>
            <div className="col-span-12 md:col-span-4">
              <FrequencyChart data={workoutFrequency} />
            </div>
            <div className="col-span-12 md:col-span-4">
              <PerformanceChart data={monthlyPerformance} />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4">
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
            <div className="col-span-12 lg:col-span-4">
              <PeriodSummary overview={overview} />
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
