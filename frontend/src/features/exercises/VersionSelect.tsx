import { cn } from '../../lib/cn'

export type Version = 'masculina' | 'feminina'

export function VersionSelect({
  version,
  onChange,
}: {
  version: Version
  onChange: (v: Version) => void
}) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => onChange('masculina')}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition',
          version === 'masculina'
            ? 'bg-primary-500 text-white shadow-sm'
            : 'border border-primary-300 bg-surface text-primary-600 hover:bg-primary-50',
        )}
      >
        ♂ Versão Masculina
      </button>
      <button
        type="button"
        onClick={() => onChange('feminina')}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition',
          version === 'feminina'
            ? 'bg-primary-500 text-white shadow-sm'
            : 'border border-primary-300 bg-surface text-primary-600 hover:bg-primary-50',
        )}
      >
        ♀ Versão Feminina
      </button>
    </div>
  )
}
