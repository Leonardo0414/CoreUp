import { GoalsEditor } from '../goals/GoalsEditor'
import { RoutineEditor } from './RoutineEditor'
import { PlanningForm } from './PlanningForm'
import { useState } from 'react'
import { CalendarDays, Plus } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { SegmentedTabs, type SegmentedTabItem } from '../../components/ui/SegmentedTabs'
import { CalendarCard } from './CalendarCard'
import { UpcomingActivitiesCard } from './UpcomingActivitiesCard'
import { WeekSummaryCard } from './WeekSummaryCard'
import { useCalendarMonth, usePlanningData, useToday } from './usePlanning'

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

export function PlanningPage() {
  const [planningOpen, setPlanningOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState<PlannedActivity | null>(null)
  const [activeTab, setActiveTab] = useState<TabValue>('calendar')
  const today = useToday()
  const { currentMonth, prevMonth, nextMonth } = useCalendarMonth()
  const { activityMap, upcomingActivities, weekStart, weekSummary } = usePlanningData(currentMonth, today)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Planejamento / Calendário"
        icon={CalendarDays}
        subtitle="Organize seus treinos, alimentação e metas. Visualize seu mês e mantenha a consistência."
      />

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

          <div className="col-span-12 flex flex-col gap-6 lg:col-span-4">
            <UpcomingActivitiesCard activities={upcomingActivities} />
            <WeekSummaryCard weekStart={weekStart} summary={weekSummary} />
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
