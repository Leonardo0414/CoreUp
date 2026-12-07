import { NavLink, Outlet } from 'react-router'
import { useState } from 'react'
import { DecorativeWaves } from './DecorativeWaves'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

const mobileLinks = [
  { to: '/', label: 'Inicio' },
  { to: '/treinos', label: 'Treinos' },
  { to: '/alimentacao', label: 'Alimentacao' },
  { to: '/evolucao', label: 'Evolucao' },
  { to: '/planejamento', label: 'Planejamento' },
  { to: '/perfil', label: 'Perfil' },
]

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  return (
    <div className="flex min-h-screen bg-bg-app">
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <nav
            aria-label="Menu mobile"
            className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col gap-2 overflow-y-auto bg-white p-5 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <strong className="text-xl text-blue-600">CoreUp</strong>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar navegacao"
                className="rounded-lg border px-3 py-2"
              >
                Fechar
              </button>
            </div>

            {mobileLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  'rounded-lg px-4 py-3 text-sm font-medium ' +
                  (isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100')
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onMenuClick={() => setMobileMenuOpen(true)}
        />
        <main className="relative flex-1 overflow-x-hidden px-4 py-6 md:px-10">
          <DecorativeWaves position="top-right" />
          <div className="relative">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
