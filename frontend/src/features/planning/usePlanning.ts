import { useMemo, useState } from 'react'
import type { PlannedActivity } from '../../types/api'
import { usePlannedActivities, useUpcomingActivities, useWeekSummary } from './api'
import { getCalendarDays, getMonday, startOfDay, toIso } from './dates'

/** Data de hoje (00:00), fixada na montagem para manter o render puro. */
export function useToday(): Date {
  const [today] = useState(() => startOfDay(new Date()))
  return today
}

/** Mês exibido no calendário e navegação entre meses. */
export function useCalendarMonth() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = startOfDay(new Date())
    d.setDate(1)
    return d
  })

  function prevMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }
  function nextMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  return { currentMonth, prevMonth, nextMonth }
}

function groupByDate(activities: PlannedActivity[]): Map<string, PlannedActivity[]> {
  const map = new Map<string, PlannedActivity[]>()
  for (const act of activities) {
    const list = map.get(act.date) ?? []
    list.push(act)
    map.set(act.date, list)
  }
  return map
}

/** Dados do servidor da aba Calendário: atividades do mês, próximas e resumo da semana. */
export function usePlanningData(currentMonth: Date, today: Date) {
  const days = getCalendarDays(currentMonth.getFullYear(), currentMonth.getMonth())
  const rangeFrom = toIso(days[0])
  const rangeTo = toIso(days[days.length - 1])

  const { data: plannedActivities = [] } = usePlannedActivities(rangeFrom, rangeTo)
  const { data: upcomingActivities = [] } = useUpcomingActivities()

  const weekStart = useMemo(() => getMonday(today), [today])
  const { data: weekSummary } = useWeekSummary(toIso(weekStart))

  const activityMap = useMemo(() => groupByDate(plannedActivities), [plannedActivities])

  return { activityMap, upcomingActivities, weekStart, weekSummary }
}
