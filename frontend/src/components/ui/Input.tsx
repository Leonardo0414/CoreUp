import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import { cn } from '../../lib/cn'
import { fieldClasses } from './styles'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
  endAdornment?: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function Input({ invalid = false, endAdornment, className, ...props }: InputProps) {
  return (
    <div className="relative">
      <input
        aria-invalid={invalid || undefined}
        className={cn(fieldClasses(invalid), endAdornment ? 'pr-14' : undefined, className)}
        {...props}
      />
      {endAdornment && (
        <div className="absolute inset-y-0 right-3 flex items-center">{endAdornment}</div>
      )}
    </div>
  )
}
