import { GoalsEditor } from '../goals/GoalsEditor'
import { RoutineEditor } from './RoutineEditor'
import { PlanningForm } from './PlanningForm'
import { useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Dumbbell,
  Heart,
  Utensils,
  Coffee,
  Plus,
} from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { SegmentedTabs, type SegmentedTabItem } from '../../components/ui/SegmentedTabs'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { formatDuration } from '../../lib/format'
import type { ActivityType, PlannedActivity, UpcomingActivity } from '../../types/api'
import { usePlannedActivities, useUpcomingActivities, useWeekSummary } from './api'

// ── Helpers ──────────────────────────────────────────────────────────────────

function toIso(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getMonday(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = (day === 0 ? -6 : 1 - day)
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function getCalendarDays(year: number, month: number): Date[] {
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)
  const startOffset = (first.getDay() + 6) % 7
  const endOffset = (7 - ((last.getDay() + 1) % 7)) % 7
  const days: Date[] = []
  for (let i = startOffset; i > 0; i--) days.push(new Date(year, month, 1 - i))
  for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d))
  for (let i = 1; i <= endOffset; i++) days.push(new Date(year, month + 1, i))
  return days
}

function formatMonthTitle(date: Date): string {
  const text = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function formatWeekRange(weekStart: Date): string {
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  const startDay = weekStart.getDate()
  const endDay = weekEnd.getDate()
  const month = new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(weekEnd).replace('.', '')
  return `${startDay} – ${endDay} de ${month}`
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
}

type TabValue = 'calendar' | 'routine' | 'goals'

const TAB_ITEMS: SegmentedTabItem<TabValue>[] = [
  { value: 'calendar', label: 'Calendário' },
  { value: 'routine', label: 'Minha rotina' },
  { value: 'goals', label: 'Metas e Objetivos' },
]

// ── ActivityChip ─────────────────────────────────────────────────────────────

type ActivityChipProps = {
  activity: PlannedActivity
  onEdit: (activity: PlannedActivity) => void
}

const chipClasses: Record<ActivityType, string> = {
  workout: 'bg-blue-100 text-blue-700',
  cardio: 'bg-orange-100 text-orange-700',
  diet: 'bg-green-100 text-green-700',
  rest: 'bg-gray-100 text-gray-600',
}

function chipLabel(activity: PlannedActivity): string {
  if (activity.type === 'workout' && activity.workout) return `Treino ${activity.workout.letter}`
  if (activity.type === 'cardio') return 'Cardio'
  if (activity.type === 'diet') return 'Dieta'
  return 'Descanso'
}

function ActivityChip({ activity, onEdit }: ActivityChipProps) {
  return (
    <button type="button" onClick={() => onEdit(activity)}
      className={`block w-full text-left truncate rounded px-1 py-0.5 text-[10px] font-semibold leading-tight ${chipClasses[activity.type]}`}
    >
      {chipLabel(activity)}
    </button>
  )
}

// ── Legend chip ───────────────────────────────────────────────────────────────

type LegendItem = { label: string; className: string }
const LEGEND: LegendItem[] = [
  { label: 'Treino', className: 'bg-blue-100 text-blue-700' },
  { label: 'Cardio', className: 'bg-orange-100 text-orange-700' },
  { label: 'Dieta', className: 'bg-green-100 text-green-700' },
  { label: 'Descanso', className: 'bg-gray-100 text-gray-600' },
]

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

// ── Calendar Card ─────────────────────────────────────────────────────────────

type CalendarCardProps = {
  currentMonth: Date
  onPrev: () => void
  onNext: () => void
  activityMap: Map<string, PlannedActivity[]>
  today: Date
  onEdit: (activity: PlannedActivity) => void
}

function CalendarCard({ currentMonth, onPrev, onNext, activityMap, today, onEdit }: CalendarCardProps) {
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const days = getCalendarDays(year, month)

  return (
    <Card className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-text-muted hover:bg-surface-muted"
            aria-label="Mês anterior"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-[160px] text-center text-h3 font-bold text-text-strong">
            {formatMonthTitle(currentMonth)}
          </span>
          <button
            type="button"
            onClick={onNext}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-text-muted hover:bg-surface-muted"
            aria-label="Próximo mês"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <button
          type="button"
          className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm text-text-muted hover:bg-surface-muted"
        >
          Mês
          <ChevronDown size={14} />
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {LEGEND.map((item) => (
          <span
            key={item.label}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${item.className}`}
          >
            {item.label}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border bg-border">
        {/* Weekday headers */}
        {WEEKDAYS.map((wd) => (
          <div
            key={wd}
            className="bg-surface-muted px-1 py-2 text-center text-xs font-semibold text-text-muted"
          >
            {wd}
          </div>
        ))}

        {/* Day cells */}
        {days.map((day, idx) => {
          const isCurrentMonth = day.getMonth() === month
          const isToday = isSameDay(day, today)
          const key = toIso(day)
          const activities = activityMap.get(key) ?? []

          return (
            <div
              key={idx}
              className={[
                'flex min-h-[72px] flex-col gap-0.5 p-1.5',
                isToday
                  ? 'border border-primary-400 bg-primary-50'
                  : 'bg-surface',
              ].join(' ')}
            >
              <span
                className={[
                  'mb-0.5 text-xs font-semibold',
                  isToday
                    ? 'text-primary-600'
                    : isCurrentMonth
                    ? 'text-text-strong'
                    : 'text-text-muted opacity-40',
                ].join(' ')}
              >
                {day.getDate()}
              </span>
              {activities.slice(0, 3).map((act) => (
                <ActivityChip key={act.id} activity={act} onEdit={onEdit} />
              ))}
              {activities.length > 3 && (
                <span className="text-[10px] text-text-muted">+{activities.length - 3}</span>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

// ── UpcomingItem ──────────────────────────────────────────────────────────────

const activityIcons: Record<ActivityType, typeof Dumbbell> = {
  workout: Dumbbell,
  cardio: Heart,
  diet: Utensils,
  rest: Coffee,
}

const activityIconBg: Record<ActivityType, string> = {
  workout: 'bg-blue-100 text-blue-600',
  cardio: 'bg-orange-100 text-orange-600',
  diet: 'bg-green-100 text-green-600',
  rest: 'bg-gray-100 text-gray-500',
}

function upcomingTitle(act: UpcomingActivity): string {
  if (act.type === 'workout' && act.workout) return `Treino ${act.workout.letter}`
  if (act.type === 'cardio') return 'Cardio'
  if (act.type === 'diet') return 'Dieta'
  return 'Descanso'
}

function upcomingWhen(act: UpcomingActivity): string {
  if (act.days_from_today === 0) return 'Hoje'
  if (act.days_from_today === 1) return 'Amanhã'
  const date = new Date(act.date + 'T00:00:00')
  const wd = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(date)
  return wd.charAt(0).toUpperCase() + wd.slice(1)
}

function upcomingDateLabel(act: UpcomingActivity): string {
  const [year, month, day] = act.date.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
    .format(date)
    .replace('.', '')
}

type UpcomingItemProps = { activity: UpcomingActivity }

function UpcomingItem({ activity }: UpcomingItemProps) {
  const Icon = activityIcons[activity.type]
  const iconClass = activityIconBg[activity.type]
  const badgeVariant =
    activity.days_from_today === 0
      ? 'primary'
      : activity.days_from_today === 1
      ? 'warning'
      : 'neutral'

  const badgeText =
    activity.days_from_today === 0
      ? 'Hoje'
      : activity.days_from_today === 1
      ? 'Amanhã'
      : `Em ${activity.days_from_today} dias`

  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconClass}`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-text-strong">{upcomingTitle(activity)}</p>
        <p className="text-xs text-text-muted">
          {upcomingWhen(activity)} • {upcomingDateLabel(activity)}
          {activity.duration_minutes ? ` • ${formatDuration(activity.duration_minutes)}` : ''}
        </p>
      </div>
      <Badge variant={badgeVariant}>{badgeText}</Badge>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export function PlanningPage() {
  const [planningOpen, setPlanningOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState<PlannedActivity | null>(null)
  const [activeTab, setActiveTab] = useState<TabValue>('calendar')
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date()
    d.setDate(1)
    d.setHours(0, 0, 0, 0)
    return d
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Calendar range
  const calendarDays = getCalendarDays(currentMonth.getFullYear(), currentMonth.getMonth())
  const rangeFrom = toIso(calendarDays[0])
  const rangeTo = toIso(calendarDays[calendarDays.length - 1])

  const { data: plannedActivities = [] } = usePlannedActivities(rangeFrom, rangeTo)
  const { data: upcomingActivities = [] } = useUpcomingActivities()

  const weekStart = getMonday(today)
  const weekStartIso = toIso(weekStart)
  const { data: weekSummary } = useWeekSummary(weekStartIso)

  // Build activity map
  const activityMap = new Map<string, PlannedActivity[]>()
  for (const act of plannedActivities) {
    const list = activityMap.get(act.date) ?? []
    list.push(act)
    activityMap.set(act.date, list)
  }

  function prevMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }
  function nextMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Planejamento / Calendário"
        icon={CalendarDays}
        subtitle="Organize seus treinos, alimentação e metas. Visualize seu mês e mantenha a consistência."
      />

      {/* Tabs row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          items={TAB_ITEMS}
          value={activeTab}
          onChange={setActiveTab}
          label="Seções do planejamento"
          className="flex-1"
        />
        <Button icon={Plus} variant="primary" size="md" onClick={() => setPlanningOpen(true)}>
          Planejar semana
        </Button>
            {planningOpen && (
              <PlanningForm onClose={() => setPlanningOpen(false)} />
            )}
      </div>

      {editingActivity && (
        <PlanningForm
          key={editingActivity.id}
          activity={editingActivity}
          onClose={() => setEditingActivity(null)}
        />
      )}

      {/* Tab panels */}
      {activeTab === 'calendar' && (
        <div className="grid grid-cols-12 gap-6">
          {/* Calendar — col-span-8 */}
          <div className="col-span-12 lg:col-span-8">
            <CalendarCard
              currentMonth={currentMonth}
              onPrev={prevMonth}
              onNext={nextMonth}
              activityMap={activityMap}
                    onEdit={setEditingActivity}
              today={today}
            />
          </div>

          {/* Sidebar — col-span-4 */}
          <div className="col-span-12 flex flex-col gap-6 lg:col-span-4">
            {/* Próximas atividades */}
            <Card className="flex flex-col gap-4">
              <h2 className="text-h3 font-bold text-text-strong">Próximas atividades</h2>
              {upcomingActivities.length === 0 ? (
                <p className="text-sm text-text-muted">Nenhuma atividade programada.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {upcomingActivities.slice(0, 4).map((act) => (
                    <UpcomingItem key={act.id} activity={act} />
                  ))}
                </div>
              )}
            </Card>

            {/* Resumo da semana */}
            <Card className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-h3 font-bold text-text-strong">Resumo da semana</h2>
                <button
                  type="button"
                  className="flex items-center gap-1 text-xs text-text-muted hover:text-text"
                >
                  {formatWeekRange(weekStart)}
                  <ChevronDown size={14} />
                </button>
              </div>

              {weekSummary ? (
                <>
                  <div className="flex justify-center">
                    <ProgressRing
                      value={weekSummary.completed_percent}
                      display={`${weekSummary.completed_percent}%`}
                      label="Percentual da semana planejada concluído"
                      caption="da semana planejada"
                      size={120}
                      strokeWidth={14}
                    />
                  </div>

                  <ul className="flex flex-col gap-2">
                    <li className="text-sm text-text">
                      <span className="font-bold text-text-strong">{weekSummary.workouts.count}</span>{' '}
                      {weekSummary.workouts.count === 1 ? 'treino' : 'treinos'}
                      {weekSummary.workouts.letters.length > 0 && (
                        <> ({weekSummary.workouts.letters.join('/')})</>
                      )}
                    </li>
                    <li className="text-sm text-text">
                      <span className="font-bold text-text-strong">{weekSummary.cardio_sessions}</span>{' '}
                      {weekSummary.cardio_sessions === 1 ? 'sessão' : 'sessões'} de cardio
                    </li>
                    <li className="text-sm text-text">
                      <span className="font-bold text-text-strong">{weekSummary.diet_days}</span>{' '}
                      {weekSummary.diet_days === 1 ? 'dia' : 'dias'} de dieta
                    </li>
                    <li className="text-sm text-text">
                      <span className="font-bold text-text-strong">{weekSummary.rest_days}</span>{' '}
                      {weekSummary.rest_days === 1 ? 'dia' : 'dia(s)'} de descanso
                    </li>
                  </ul>
                </>
              ) : (
                <p className="text-sm text-text-muted">Sem dados para esta semana.</p>
              )}
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'routine' && (
        <RoutineEditor />
      )}

      {activeTab === 'goals' && (
        <GoalsEditor />
      )}
    </div>
  )
}
