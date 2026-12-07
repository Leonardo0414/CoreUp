import { Crown, User } from 'lucide-react'
import { Avatar } from '../../../components/ui/Avatar'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import type { Profile } from '../../../types/api'

export function ProfileHeroCard({ profile }: { profile: Profile }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-r from-primary-50 to-white p-6 shadow-card">
      <div className="flex items-center gap-5">
        <div className="relative shrink-0">
          <Avatar name={profile.name} src={profile.avatar_url} size={48} className="!size-[72px] !text-xl" />
          {profile.is_premium && (
            <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-warning-50 shadow">
              <Crown size={14} className="text-yellow-500" aria-hidden />
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1.5">
          <h2 className="text-h2 font-bold text-text-strong">{profile.name}</h2>
          <p className="text-sm text-text-muted">{profile.email}</p>
          {profile.is_premium && (
            <Badge variant="warning" icon={Crown}>
              Usuária CoreUp Premium
            </Badge>
          )}
        </div>

        <div className="hidden shrink-0 items-center justify-center sm:flex" aria-hidden>
          <User size={96} strokeWidth={1} className="text-primary-100" />
        </div>
      </div>

      <div className="mt-5">
        <Button variant="outline" size="sm" disabled>
          Editar perfil
        </Button>
      </div>
    </div>
  )
}
