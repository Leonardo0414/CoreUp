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

function ComingSoon() {
  return (
    <Card>
      <p className="text-sm text-text-muted">Em breve.</p>
    </Card>
  )
}

export function PlanningPage() {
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
        <Button icon={Plus} variant="primary" size="md">
          Planejar semana
        </Button>
      </div>

      {activeTab === 'calendar' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8">
            <CalendarCard
              currentMonth={currentMonth}
              onPrev={prevMonth}
              onNext={nextMonth}
              activityMap={activityMap}
              today={today}
            />
          </div>

          <div className="col-span-12 flex flex-col gap-6 lg:col-span-4">
            <UpcomingActivitiesCard activities={upcomingActivities} />
            <WeekSummaryCard weekStart={weekStart} summary={weekSummary} />
          </div>
        </div>
      )}

      {activeTab === 'routine' && <ComingSoon />}
      {activeTab === 'goals' && <ComingSoon />}
    </div>
  )
}
