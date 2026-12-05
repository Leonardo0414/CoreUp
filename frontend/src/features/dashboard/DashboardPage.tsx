import { PageHeader } from '../../components/ui/PageHeader'
import { useDashboard } from './api'
import { DASHBOARD_SUBTITLE } from './constants'
import { DashboardStats } from './DashboardStats'
import { EvolutionHighlightsCard } from './EvolutionHighlightsCard'
import { TodayWorkoutCard } from './TodayWorkoutCard'
import { WeekSummaryCard } from './WeekSummaryCard'
import { WeeklyActivityCard } from './WeeklyActivityCard'

function DashboardMessage({ message }: { message: string }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Olá! 👋" subtitle={DASHBOARD_SUBTITLE} />
      <p className="text-text-muted">{message}</p>
    </div>
  )
}

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboard()

  if (isLoading) return <DashboardMessage message="Carregando..." />
  if (isError || !data) return <DashboardMessage message="Não foi possível carregar o dashboard." />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`Olá, ${data.greeting_name}! 👋`} subtitle={DASHBOARD_SUBTITLE} />

      <DashboardStats stats={data.stats} />

      <div className="grid grid-cols-12 gap-4">
        <TodayWorkoutCard todayWorkout={data.today_workout} />
        <WeeklyActivityCard weeklyActivity={data.weekly_activity} />
      </div>

      <div className="grid grid-cols-12 gap-4">
        <WeekSummaryCard summary={data.week_summary} />
        <EvolutionHighlightsCard highlights={data.highlights} />
      </div>
    </div>
  )
}
