import { Eye, EyeOff } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import { cn } from '../../lib/cn'
import { Input } from './Input'
import { focusRing } from './styles'

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'endAdornment'>

export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          className={cn(
            'flex size-8 cursor-pointer items-center justify-center rounded-sm text-text hover:text-primary-500',
            focusRing,
          )}
        >
          <Icon size={20} aria-hidden />
        </button>
      }
    />
  )
}
