import { Bell, ChevronDown, Dumbbell, Menu, Search, Target, UtensilsCrossed } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../features/auth/AuthContext'
import { useSearch } from '../../features/search/api'
import { cn } from '../../lib/cn'
import { Avatar } from '../ui/Avatar'
import { Divider } from '../ui/Divider'
import { focusRing } from '../ui/styles'

function SearchBar() {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const debouncedQuery = useDebounce(query, 300)
  const { data: results } = useSearch(debouncedQuery)

  const showDropdown = focused && debouncedQuery.trim().length >= 1

  useEffect(() => {
    if (!showDropdown) return
    function close(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setFocused(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [showDropdown])

  const hasResults = results && (
    results.workouts.length + results.exercises.length + results.meals.length + results.goals.length > 0
  )

  function handleSelect() {
    setQuery('')
    setFocused(false)
  }

  return (
    <div ref={containerRef} role="search" className="relative w-full max-w-155 min-w-0">
      <Search size={22} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-text-muted" aria-hidden />
      <input
        type="search"
        aria-label="Buscar"
        placeholder="Buscar treinos, alimentos, planos..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        className={cn(
          'h-11 w-full rounded-md border border-border bg-surface-muted pr-4 pl-14 text-body text-text placeholder:text-text-muted',
          'focus:border-primary-500 focus:outline-none focus:ring-3 focus:ring-primary-500/25',
        )}
      />

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-80 overflow-y-auto rounded-md border border-border bg-surface shadow-raised">
          {!results && (
            <p className="px-4 py-3 text-body text-text-muted">Buscando...</p>
          )}
          {results && !hasResults && (
            <p className="px-4 py-3 text-body text-text-muted">Nenhum resultado encontrado.</p>
          )}
          {results && hasResults && (
            <div className="flex flex-col py-1">
              {results.workouts.length > 0 && (
                <SearchSection title="Treinos">
                  {results.workouts.map((w) => (
                    <SearchItem
                      key={`w-${w.id}`}
                      icon={<Dumbbell size={16} />}
                      label={`${w.letter} — ${w.name}`}
                      onClick={() => { navigate(`/treinos/${w.id}`); handleSelect() }}
                    />
                  ))}
                </SearchSection>
              )}
              {results.exercises.length > 0 && (
                <SearchSection title="Exercícios">
                  {results.exercises.map((e) => (
                    <SearchItem
                      key={`e-${e.id}`}
                      icon={<Dumbbell size={16} />}
                      label={e.name}
                      onClick={() => { navigate(`/exercicios/${e.id}`); handleSelect() }}
                    />
                  ))}
                </SearchSection>
              )}
              {results.meals.length > 0 && (
                <SearchSection title="Refeições">
                  {results.meals.map((m) => (
                    <SearchItem
                      key={`m-${m.id}`}
                      icon={<UtensilsCrossed size={16} />}
                      label={m.description ?? m.type}
                      sublabel={`${m.calories} kcal — ${m.eaten_on}`}
                      onClick={() => { navigate('/alimentacao'); handleSelect() }}
                    />
                  ))}
                </SearchSection>
              )}
              {results.goals.length > 0 && (
                <SearchSection title="Metas">
                  {results.goals.map((g) => (
                    <SearchItem
                      key={`g-${g.id}`}
                      icon={<Target size={16} />}
                      label={g.title}
                      onClick={() => { navigate('/perfil'); handleSelect() }}
                    />
                  ))}
                </SearchSection>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SearchSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="px-4 py-1.5 text-caption font-semibold uppercase tracking-wider text-text-muted">{title}</p>
      {children}
    </div>
  )
}

function SearchItem({ icon, label, sublabel, onClick }: { icon: React.ReactNode; label: string; sublabel?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-surface-muted', focusRing)}
    >
      <span className="shrink-0 text-text-muted">{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-body text-text-strong">{label}</p>
        {sublabel && <p className="truncate text-caption text-text-muted">{sublabel}</p>}
      </div>
    </button>
  )
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  if (!user) return null

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  const menuItemClasses = cn('block w-full cursor-pointer rounded-sm px-4 py-2 text-left text-body text-text hover:bg-surface-muted', focusRing)

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn('flex cursor-pointer items-center gap-4 rounded-full', focusRing)}
      >
        <Avatar name={user.name} src={user.avatar_url} size={48} />
        <span className="text-lg font-semibold text-text-strong max-md:sr-only">{user.name}</span>
        <ChevronDown size={20} className="text-text" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-48 rounded-md border border-border bg-surface p-1.5 shadow-raised">
          <Link role="menuitem" to="/perfil" onClick={() => setOpen(false)} className={menuItemClasses}>
            Perfil
          </Link>
          <button role="menuitem" type="button" onClick={handleLogout} className={menuItemClasses}>
            Sair
          </button>
        </div>
      )}
    </div>
  )
}

export function Topbar({
  onMenuClick,
}: {
  onMenuClick?: () => void
}) {
  return (
    <header className="relative z-10 flex min-h-18 flex-wrap md:flex-nowrap shrink-0 items-center gap-6 bg-surface px-4 md:px-12 gap-y-3 py-3">
      <button
        type="button"
        aria-label="Abrir menu de navegacao"
        onClick={onMenuClick}
        className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
      >
        <Menu size={22} aria-hidden />
      </button>

      <div className="order-3 w-full min-w-0 md:order-none md:flex-1">
        <SearchBar />
      </div>
      <div className="ml-auto flex items-center gap-6">
        <button
          type="button"
          aria-label="Notificações"
          className={cn('relative flex size-11 cursor-pointer items-center justify-center rounded-full text-text hover:bg-surface-muted', focusRing)}
        >
          <Bell size={24} strokeWidth={1.75} aria-hidden />
          <span className="absolute top-2 right-2.5 size-2.5 rounded-full border-2 border-surface bg-notification" aria-hidden />
        </button>
        <Divider orientation="vertical" className="h-8 self-center" />
        <UserMenu />
      </div>
    </header>
  )
}
