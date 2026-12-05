import { BarChart3, Calendar, House, LogOut, Shield, User, Utensils } from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../features/auth/AuthContext'
import { cn } from '../../lib/cn'
import { Divider } from '../ui/Divider'
import { Logo } from '../ui/Logo'
import { focusRing, type IconComponent } from '../ui/styles'
import { WorkoutIcon } from '../ui/WorkoutIcon'
import { DecorativeWaves } from './DecorativeWaves'

type NavItem = { to: string; label: string; icon: IconComponent; alsoActiveOn?: string }

const navItems: NavItem[] = [
  { to: '/', label: 'Início', icon: House },
  { to: '/treinos', label: 'Treinos', icon: WorkoutIcon, alsoActiveOn: '/exercicios' },
  { to: '/alimentacao', label: 'Alimentação', icon: Utensils },
  { to: '/evolucao', label: 'Evolução', icon: BarChart3 },
  { to: '/planejamento', label: 'Planejamento', icon: Calendar },
  { to: '/perfil', label: 'Perfil', icon: User },
]

const adminItem: NavItem = { to: '/admin/exercicios', label: 'Administração', icon: Shield, alsoActiveOn: '/admin' }

const itemClasses =
  'flex h-12 w-full cursor-pointer items-center gap-4 rounded-md px-4 text-lg transition-colors max-lg:justify-center max-lg:px-0'

export function Sidebar() {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const items = user?.role === 'admin' ? [...navItems, adminItem] : navItems
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sticky top-0 flex h-screen w-18 shrink-0 flex-col overflow-hidden bg-bg-sidebar px-3 py-6 lg:w-60">
      <DecorativeWaves position="bottom-left" />
      <div className="relative px-2 lg:px-4">
        <Logo className="max-lg:[&>span:last-child]:sr-only" />
      </div>
      <nav aria-label="Menu principal" className="relative mt-14">
        <ul className="flex flex-col gap-2">
          {items.map(({ to, label, icon: Icon, alsoActiveOn }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                title={label}
                className={({ isActive }) => {
                  const active = isActive || (alsoActiveOn !== undefined && pathname.startsWith(alsoActiveOn))
                  return cn(
                    itemClasses,
                    focusRing,
                    active ? 'bg-primary-100 font-semibold text-primary-500' : 'font-medium text-text hover:bg-surface-muted',
                  )
                }}
              >
                <Icon size={24} strokeWidth={1.75} aria-hidden />
                <span className="max-lg:sr-only">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="relative mt-auto flex flex-col gap-4">
        <Divider />
        <button type="button" onClick={handleLogout} title="Sair" className={cn(itemClasses, focusRing, 'font-medium text-text hover:bg-surface-muted')}>
          <LogOut size={24} strokeWidth={1.75} aria-hidden />
          <span className="max-lg:sr-only">Sair</span>
        </button>
      </div>
    </aside>
  )
}
