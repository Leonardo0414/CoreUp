import { NavLink } from 'react-router'
import { cn } from '../../lib/cn'
import { focusRing } from '../../components/ui/styles'

const tabs = [
  { to: '/admin/exercicios', label: 'Exercícios' },
  { to: '/admin/musculos', label: 'Grupos musculares' },
]

export function AdminTabs() {
  return (
    <nav aria-label="Seções da administração" className="flex gap-2 overflow-x-auto">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            cn(
              'whitespace-nowrap rounded-md px-4 py-2 font-semibold transition-colors',
              focusRing,
              isActive ? 'bg-primary-100 text-primary-600' : 'text-text hover:bg-surface-muted',
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
