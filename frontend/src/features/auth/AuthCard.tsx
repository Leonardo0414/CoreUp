import type { FormEvent, ReactNode } from 'react'
import { Card } from '../../components/ui/Card'
import { Divider } from '../../components/ui/Divider'

type AuthCardProps = {
  title: string
  subtitle: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  footer: ReactNode
  children: ReactNode
}

export function AuthCard({ title, subtitle, onSubmit, footer, children }: AuthCardProps) {
  return (
    <Card variant="raised" padding="lg" className="w-full max-w-2xl pt-10 pb-8">
      <h2 className="text-auth-title font-extrabold text-text-strong">{title}</h2>
      <p className="mt-1 text-xl text-text">{subtitle}</p>
      <form noValidate onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
        {children}
      </form>
      <Divider className="mt-6" />
      <p className="mt-5 text-center text-lg text-text">{footer}</p>
    </Card>
  )
}
