import { Dumbbell, type LucideProps } from 'lucide-react'
import { cn } from '../../lib/cn'

export function WorkoutIcon({ className, ...props }: LucideProps) {
  return <Dumbbell className={cn('rotate-45', className)} {...props} />
}
