import { type KeyboardEvent, type ReactNode, useId, useRef } from 'react'
import { cn } from '../../lib/cn'
import { focusRing, type IconComponent } from './styles'

export type SegmentedTabItem<T extends string> = { value: T; label: string; icon?: IconComponent }

type SegmentedTabsProps<T extends string> = {
  items: SegmentedTabItem<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
  children?: ReactNode
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  label,
  className,
  children,
}: SegmentedTabsProps<T>) {
  const baseId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const tabId = (itemValue: T) => `${baseId}-tab-${itemValue}`
  const panelId = `${baseId}-panel`

  function select(index: number) {
    onChange(items[index].value)
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = items.findIndex((item) => item.value === value)
    const last = items.length - 1
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    if (!(event.key in targets)) return
    event.preventDefault()
    select(targets[event.key])
  }

  return (
    <>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className={cn(
          'flex gap-2 overflow-x-auto rounded-lg border border-border bg-surface p-1.5 shadow-card',
          className,
        )}
      >
        {items.map(({ value: itemValue, label: itemLabel, icon: Icon }) => {
          const active = itemValue === value
          return (
            <button
              key={itemValue}
              id={tabId(itemValue)}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={panelId}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(itemValue)}
              className={cn(
                'flex h-11 flex-1 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-md border px-5 text-item transition-colors',
                focusRing,
                active
                  ? 'border-primary-200 bg-primary-100 font-semibold text-primary-600'
                  : 'border-transparent text-text hover:bg-surface-muted',
              )}
            >
              {Icon && <Icon size={22} strokeWidth={1.75} aria-hidden />}
              {itemLabel}
            </button>
          )
        })}
      </div>
      <div id={panelId} role="tabpanel" aria-labelledby={tabId(value)} tabIndex={0} className="outline-none">
        {children}
      </div>
    </>
  )
}
