import type { MuscleGroup } from '../../types/api'

const PRIMARY_COLOR = '#3b82f6'
const SECONDARY_COLOR = '#93c5fd'

type MuscleColors = Record<string, string>

function buildMuscleColors(muscleGroups: MuscleGroup[]): MuscleColors {
  const colors: MuscleColors = {}
  for (const mg of muscleGroups) {
    colors[mg.slug] = mg.role === 'primary' ? PRIMARY_COLOR : SECONDARY_COLOR
  }
  return colors
}

function getMuscleColor(colors: MuscleColors, slug: string): string {
  return colors[slug] ?? '#e2e8f0'
}

type MuscleMapProps = {
  muscleGroups: MuscleGroup[]
}

export function MuscleMapSVG({ muscleGroups }: MuscleMapProps) {
  const colors = buildMuscleColors(muscleGroups)
  const c = (slug: string) => getMuscleColor(colors, slug)

  return (
    <div className="flex gap-4 justify-center items-end">
      {/* Vista frontal */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs text-text-muted font-medium">Frente</span>
        <svg width="80" height="180" viewBox="0 0 80 180" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Cabeça */}
          <ellipse cx="40" cy="12" rx="11" ry="12" fill="#e2e8f0" />
          {/* Pescoço */}
          <rect x="34" y="23" width="12" height="8" rx="3" fill="#e2e8f0" />
          {/* Tronco base */}
          <rect x="18" y="30" width="44" height="52" rx="6" fill="#e2e8f0" />
          {/* Deltoides frente — shoulders */}
          <ellipse cx="13" cy="40" rx="8" ry="10" fill={c('shoulders')} />
          <ellipse cx="67" cy="40" rx="8" ry="10" fill={c('shoulders')} />
          {/* Peitoral — chest */}
          <ellipse cx="31" cy="47" rx="12" ry="10" fill={c('chest')} />
          <ellipse cx="49" cy="47" rx="12" ry="10" fill={c('chest')} />
          {/* Abdômen — abs */}
          <rect x="27" y="58" width="26" height="22" rx="4" fill={c('abs')} />
          {/* Bíceps frente — biceps */}
          <ellipse cx="8" cy="58" rx="6" ry="12" fill={c('biceps')} />
          <ellipse cx="72" cy="58" rx="6" ry="12" fill={c('biceps')} />
          {/* Antebraços */}
          <ellipse cx="6" cy="82" rx="5" ry="10" fill="#e2e8f0" />
          <ellipse cx="74" cy="82" rx="5" ry="10" fill="#e2e8f0" />
          {/* Quadril */}
          <rect x="20" y="82" width="40" height="14" rx="4" fill="#e2e8f0" />
          {/* Quadríceps frente — quadriceps */}
          <ellipse cx="31" cy="118" rx="12" ry="20" fill={c('quadriceps')} />
          <ellipse cx="49" cy="118" rx="12" ry="20" fill={c('quadriceps')} />
          {/* Joelhos */}
          <ellipse cx="31" cy="140" rx="9" ry="6" fill="#e2e8f0" />
          <ellipse cx="49" cy="140" rx="9" ry="6" fill="#e2e8f0" />
          {/* Panturrilhas frente */}
          <ellipse cx="31" cy="158" rx="8" ry="14" fill={c('calves')} />
          <ellipse cx="49" cy="158" rx="8" ry="14" fill={c('calves')} />
        </svg>
      </div>

      {/* Vista posterior */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs text-text-muted font-medium">Costas</span>
        <svg width="80" height="180" viewBox="0 0 80 180" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Cabeça */}
          <ellipse cx="40" cy="12" rx="11" ry="12" fill="#e2e8f0" />
          {/* Pescoço */}
          <rect x="34" y="23" width="12" height="8" rx="3" fill="#e2e8f0" />
          {/* Tronco base */}
          <rect x="18" y="30" width="44" height="52" rx="6" fill="#e2e8f0" />
          {/* Deltoides costas — shoulders */}
          <ellipse cx="13" cy="40" rx="8" ry="10" fill={c('shoulders')} />
          <ellipse cx="67" cy="40" rx="8" ry="10" fill={c('shoulders')} />
          {/* Dorsal / costas — back */}
          <ellipse cx="40" cy="50" rx="18" ry="16" fill={c('back')} />
          {/* Tríceps costas — triceps */}
          <ellipse cx="8" cy="56" rx="6" ry="12" fill={c('triceps')} />
          <ellipse cx="72" cy="56" rx="6" ry="12" fill={c('triceps')} />
          {/* Antebraços */}
          <ellipse cx="6" cy="82" rx="5" ry="10" fill="#e2e8f0" />
          <ellipse cx="74" cy="82" rx="5" ry="10" fill="#e2e8f0" />
          {/* Lombar */}
          <rect x="27" y="68" width="26" height="16" rx="4" fill="#e2e8f0" />
          {/* Glúteos — glutes */}
          <ellipse cx="31" cy="92" rx="13" ry="10" fill={c('glutes')} />
          <ellipse cx="49" cy="92" rx="13" ry="10" fill={c('glutes')} />
          {/* Posterior de coxa — hamstrings */}
          <ellipse cx="31" cy="118" rx="12" ry="20" fill={c('hamstrings')} />
          <ellipse cx="49" cy="118" rx="12" ry="20" fill={c('hamstrings')} />
          {/* Joelhos */}
          <ellipse cx="31" cy="140" rx="9" ry="6" fill="#e2e8f0" />
          <ellipse cx="49" cy="140" rx="9" ry="6" fill="#e2e8f0" />
          {/* Panturrilhas costas — calves */}
          <ellipse cx="31" cy="158" rx="8" ry="14" fill={c('calves')} />
          <ellipse cx="49" cy="158" rx="8" ry="14" fill={c('calves')} />
        </svg>
      </div>
    </div>
  )
}
