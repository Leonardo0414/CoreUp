import { ChevronDown, Pencil } from 'lucide-react'

type InfoRowProps = { label: string; value: string; hasChevron?: boolean }

export function InfoRow({ label, value, hasChevron = false }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between border-b border-border py-3 last:border-b-0">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm text-text-muted">{label}</span>
        <span className="font-medium text-text-strong">{value}</span>
      </div>
      <button
        type="button"
        disabled
        className="flex size-8 shrink-0 items-center justify-center rounded-md text-text-muted opacity-50"
        aria-label={`Editar ${label}`}
      >
        {hasChevron ? <ChevronDown size={16} aria-hidden /> : <Pencil size={16} aria-hidden />}
      </button>
    </div>
  )
}
