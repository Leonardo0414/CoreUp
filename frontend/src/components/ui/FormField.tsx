import type { IconComponent } from './styles'
import { type ReactNode, useId } from 'react'
import { cn } from '../../lib/cn'

export type FieldControlProps = {
  id: string
  invalid: boolean
  'aria-describedby': string | undefined
}

type FormFieldProps = {
  label: string
  icon?: IconComponent
  error?: string
  className?: string
  children: (control: FieldControlProps) => ReactNode
}

export function FormField({ label, icon: Icon, error, className, children }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="flex items-center gap-2 text-item font-semibold text-text-strong">
        {Icon && <Icon size={20} strokeWidth={1.75} className="text-text" aria-hidden />}
        {label}
      </label>
      {children({ id, invalid: Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="text-caption text-danger-600">
          {error}
        </p>
      )}
    </div>
  )
}
