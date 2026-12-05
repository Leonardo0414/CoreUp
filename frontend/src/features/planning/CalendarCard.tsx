import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { formatMonthYearOf } from '../../lib/format'
import type { PlannedActivity } from '../../types/api'
import { ActivityChip } from './ActivityChip'
import { LEGEND } from './activities'
import { getCalendarDays, isSameDay, toIso } from './dates'

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

type CalendarCardProps = {
  currentMonth: Date
  onPrev: () => void
  onNext: () => void
  activityMap: Map<string, PlannedActivity[]>
  today: Date
}

export function CalendarCard({ currentMonth, onPrev, onNext, activityMap, today }: CalendarCardProps) {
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
            {formatMonthYearOf(currentMonth)}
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
                <ActivityChip key={act.id} activity={act} />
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
