import type { PlannedActivity } from '../../types/api'
import { activityLabel, chipClasses } from './activities'

type ActivityChipProps = {
  activity: PlannedActivity
}

export function ActivityChip({ activity }: ActivityChipProps) {
  return (
    <span
      className={`block truncate rounded px-1 py-0.5 text-[10px] font-semibold leading-tight ${chipClasses[activity.type]}`}
    >
      {activityLabel(activity)}
    </span>
  )
}
