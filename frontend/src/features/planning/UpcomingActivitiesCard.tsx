import { Coffee, Dumbbell, Heart, Utensils } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { formatDayMonth, formatDuration, formatWeekday } from '../../lib/format'
import type { ActivityType, UpcomingActivity } from '../../types/api'
import { activityLabel } from './activities'

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>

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

function upcomingWhen(act: UpcomingActivity): string {
  if (act.days_from_today === 0) return 'Hoje'
  if (act.days_from_today === 1) return 'Amanhã'
  return formatWeekday(act.date)
}

function badgeFor(daysFromToday: number): { variant: BadgeVariant; text: string } {
  if (daysFromToday === 0) return { variant: 'primary', text: 'Hoje' }
  if (daysFromToday === 1) return { variant: 'warning', text: 'Amanhã' }
  return { variant: 'neutral', text: `Em ${daysFromToday} dias` }
}

type UpcomingItemProps = { activity: UpcomingActivity }

function UpcomingItem({ activity }: UpcomingItemProps) {
  const Icon = activityIcons[activity.type]
  const badge = badgeFor(activity.days_from_today)

  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${activityIconBg[activity.type]}`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-text-strong">{activityLabel(activity)}</p>
        <p className="text-xs text-text-muted">
          {upcomingWhen(activity)} • {formatDayMonth(activity.date)}
          {activity.duration_minutes ? ` • ${formatDuration(activity.duration_minutes)}` : ''}
        </p>
      </div>
      <Badge variant={badge.variant}>{badge.text}</Badge>
    </div>
  )
}

type UpcomingActivitiesCardProps = { activities: UpcomingActivity[] }

export function UpcomingActivitiesCard({ activities }: UpcomingActivitiesCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-h3 font-bold text-text-strong">Próximas atividades</h2>
      {activities.length === 0 ? (
        <p className="text-sm text-text-muted">Nenhuma atividade programada.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {activities.slice(0, 4).map((act) => (
            <UpcomingItem key={act.id} activity={act} />
          ))}
        </div>
      )}
    </Card>
  )
}
