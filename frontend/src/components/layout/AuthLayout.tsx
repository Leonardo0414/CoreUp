import { BarChart3, Apple } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { IconTile } from '../ui/IconTile'
import type { IconComponent } from '../ui/styles'
import { Logo } from '../ui/Logo'
import { WorkoutIcon } from '../ui/WorkoutIcon'
import { useAuth } from '../../features/auth/AuthContext'
import { SessionLoading } from '../../features/auth/SessionLoading'

type Feature = { icon: IconComponent; title: string; description: string }

const features: Feature[] = [
  { icon: WorkoutIcon, title: 'Treinos personalizados', description: 'Do seu nível ao seu objetivo.' },
  { icon: Apple, title: 'Plano alimentar inteligente', description: 'Equilibrado e adaptado à sua rotina.' },
  { icon: BarChart3, title: 'Evolução real', description: 'Acompanhe seus resultados com clareza.' },
]

function AuthWaves() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="auth-wave-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-primary-100)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--color-primary-300)" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="auth-wave-bottom" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-primary-300)" stopOpacity="0.6" />
          <stop offset="100%" stopColor="var(--color-primary-100)" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path d="M1150 0C1260 90 1380 140 1600 190V0Z" fill="url(#auth-wave-top)" />
      <path d="M1300 0C1380 50 1470 80 1600 100V0Z" fill="var(--color-primary-200)" fillOpacity="0.35" />
      <path d="M0 720C180 640 340 700 520 800 640 860 760 880 900 900H0Z" fill="url(#auth-wave-bottom)" />
      <path d="M0 820C200 760 380 820 560 900H0Z" fill="var(--color-primary-200)" fillOpacity="0.45" />
    </svg>
  )
}

function HeroIllustration() {
  return (
    <div className="pointer-events-none absolute bottom-12 left-1/4 hidden h-56 w-80 xl:block" aria-hidden>
      <div className="absolute bottom-2 left-0 h-24 w-60 -rotate-6 rounded-xl bg-linear-to-br from-surface to-border-strong shadow-raised" />
      <div className="absolute right-6 bottom-0 flex h-52 w-24 items-center justify-center rounded-t-lg rounded-b-xl bg-linear-to-b from-primary-500 to-primary-700 shadow-raised">
        <span className="text-name font-extrabold text-surface italic">C</span>
      </div>
    </div>
  )
}

export function AuthLayout() {
  const { user, isLoading } = useAuth()
  const state = useLocation().state as { from?: string } | null

  if (isLoading) return <SessionLoading />
  if (user) return <Navigate to={state?.from ?? '/'} replace />

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg-app">
      <AuthWaves />
      <div className="relative grid min-h-screen items-center gap-12 px-4 py-8 md:px-12 lg:grid-cols-2 xl:px-28 xl:py-12">
        <section className="flex flex-col gap-15 self-start">
          <Logo size="lg" />
          <div className="flex flex-col gap-6">
            <h1 className="max-w-2xl text-4xl font-extrabold text-text-strong lg:text-display">
              Comece agora sua jornada com o <span className="text-primary-500">CoreUp.</span>
            </h1>
            <p className="max-w-hero text-lead text-text">
              Cadastre-se gratuitamente e tenha um plano de treinos, alimentação e evolução completo em um só lugar.
            </p>
          </div>
          <ul className="flex flex-col gap-2">
            {features.map((feature) => (
              <li key={feature.title} className="flex items-center gap-4">
                <IconTile icon={feature.icon} size={72} />
                <div>
                  <p className="text-xl font-bold text-text-strong">{feature.title}</p>
                  <p className="text-item text-text">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
          </section>
        <HeroIllustration />
        <div className="flex justify-center lg:justify-end">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
