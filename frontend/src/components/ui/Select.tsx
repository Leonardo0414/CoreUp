import { ChevronDown } from 'lucide-react'
import { type ChangeEvent, type Ref, type SelectHTMLAttributes, useState } from 'react'
import { cn } from '../../lib/cn'
import { fieldClasses } from './styles'

export type SelectOption = { value: string; label: string }

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  options: SelectOption[]
  placeholder?: string
  invalid?: boolean
  ref?: Ref<HTMLSelectElement>
}

export function Select({ options, placeholder, invalid = false, className, onChange, ...props }: SelectProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(String(props.defaultValue ?? ''))
  const currentValue = props.value !== undefined ? String(props.value) : uncontrolledValue

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    setUncontrolledValue(event.target.value)
    onChange?.(event)
  }

  return (
    <div className="relative">
      <select
        aria-invalid={invalid || undefined}
        className={cn(
          fieldClasses(invalid),
          'cursor-pointer appearance-none pr-12',
          currentValue === '' && 'text-text-muted',
          className,
        )}
        onChange={handleChange}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-text">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={20}
        className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-text"
        aria-hidden
      />
    </div>
  )
}
