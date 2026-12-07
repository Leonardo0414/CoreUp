import type { LucideProps } from 'lucide-react'
import type { ComponentType } from 'react'

export type Tone = 'primary' | 'success' | 'cardio' | 'carb' | 'rest'

export const toneClasses: Record<Tone, string> = {
  primary: 'bg-primary-50 text-primary-500',
  success: 'bg-success-50 text-success-500',
  cardio: 'bg-cardio-50 text-cardio-500',
  carb: 'bg-carb-50 text-carb-500',
  rest: 'bg-rest-50 text-rest-500',
}

export const focusRing =
  'outline-none focus-visible:ring-3 focus-visible:ring-primary-500/25'

export function fieldClasses(invalid: boolean): string {
  return [
    'h-12 w-full rounded-md border bg-bg-app px-5 text-body text-text shadow-xs transition-colors',
    'placeholder:text-text-muted disabled:cursor-not-allowed disabled:opacity-50',
    'focus:border-primary-500 focus:bg-surface focus:outline-none focus:ring-3 focus:ring-primary-500/25',
    invalid ? 'border-danger-600' : 'border-border',
  ].join(' ')
}

export type IconComponent = ComponentType<LucideProps>
