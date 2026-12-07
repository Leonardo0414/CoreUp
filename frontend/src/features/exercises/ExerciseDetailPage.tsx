import { MuscleBody3D } from './components/MuscleBody3D'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, Play, ArrowRight } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useExercise } from './api'
import type { MuscleGroup } from '../../types/api'
import { cn } from '../../lib/cn'

// ── MuscleMap SVG ─────────────────────────────────────────────────────────────

type MuscleColors = Record<string, string>

function buildMuscleColors(muscleGroups: MuscleGroup[]): MuscleColors {
  const colors: MuscleColors = {}
  for (const mg of muscleGroups) {
    colors[mg.slug] = mg.role === 'primary' ? '#3b82f6' : '#93c5fd'
  }
  return colors
}

function getMuscleColor(colors: MuscleColors, slug: string): string {
  return colors[slug] ?? '#e2e8f0'
}

type MuscleMapProps = {
  muscleGroups: MuscleGroup[]
}

function MuscleMapSVG({ muscleGroups }: MuscleMapProps) {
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

// ── VersionSelect ─────────────────────────────────────────────────────────────

type Version = 'masculina' | 'feminina'

function VersionSelect({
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

// ── Helpers ───────────────────────────────────────────────────────────────────

// ── Main Page ─────────────────────────────────────────────────────────────────

export function ExerciseDetailPage() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()

  const id = exerciseId ? parseInt(exerciseId, 10) : undefined
  const workoutIdParam = searchParams.get('workout_id')
  const workoutId = workoutIdParam ? parseInt(workoutIdParam, 10) : undefined

  const { data: exercise, isLoading, isError } = useExercise(id, workoutId)

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-20 text-text-muted">
        Carregando exercício...
      </div>
    )
  }

  if (isError || !exercise) {
    return (
      <div className="flex flex-1 items-center justify-center py-20 text-text-muted">
        Exercício não encontrado.
      </div>
    )
  }

  const defaultVersion: Version =
    exercise.default_version === 'male' ? 'masculina' : 'feminina'
  const rawVersion = searchParams.get('versao') as Version | null
  const version: Version = rawVersion === 'masculina' || rawVersion === 'feminina' ? rawVersion : defaultVersion

  function handleVersionChange(v: Version) {
    const next = new URLSearchParams(searchParams)
    next.set('versao', v)
    setSearchParams(next, { replace: true })
  }

  const backHref = workoutId ? `/treinos/${workoutId}` : '/treinos'

  const repsLabel = `${exercise.suggested_reps_min} – ${exercise.suggested_reps_max} ${exercise.unit === 'seconds' ? 'segundos' : 'repetições'}`
  const setsLabel = `${exercise.suggested_sets_min} – ${exercise.suggested_sets_max} séries`

  const primaryMuscles = exercise.muscle_groups.filter((m) => m.role === 'primary')
  const secondaryMuscles = exercise.muscle_groups.filter((m) => m.role === 'secondary')
  const muscleTagLine = exercise.muscle_groups.map((m) => m.name).join(' • ')

  const media = version === 'masculina' ? exercise.media.male : exercise.media.female

  // ── Resumo card content (shared between versions) ─────────────────────────

  const resumoContent = (
    <div className="flex flex-col gap-4">
      {muscleTagLine && (
        <p className="text-sm text-text-muted">{muscleTagLine}</p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-primary-50 p-3">
          <p className="text-xs text-text-muted">Séries sugeridas</p>
          <p className="mt-0.5 text-sm font-semibold text-text-strong">{setsLabel}</p>
        </div>
        <div className="rounded-lg bg-primary-50 p-3">
          <p className="text-xs text-text-muted">
            {exercise.unit === 'seconds' ? 'Segundos sugeridos' : 'Repetições sugeridas'}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-text-strong">{repsLabel}</p>
        </div>
      </div>
    </div>
  )

  // ── Tips list ──────────────────────────────────────────────────────────────

  const tipsContent = exercise.tips.length > 0 ? (
    <ol className="flex flex-col gap-2">
      {exercise.tips.map((tip, i) => (
        <li key={i} className="flex gap-3 text-sm text-text">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-600">
            {i + 1}
          </span>
          {tip}
        </li>
      ))}
    </ol>
  ) : null

  // ── Iniciar treino button ──────────────────────────────────────────────────

  const startButton = (
    <Button disabled fullWidth icon={Play}>
      Iniciar treino
    </Button>
  )

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <PageHeader
        title={exercise.name}
        subtitle={exercise.description ?? undefined}
        back={
          <Link
            to={backHref}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-muted transition hover:bg-surface-muted hover:text-text"
          >
            <ArrowLeft size={14} />
            Voltar aos exercícios
          </Link>
        }
        action={
          <VersionSelect version={version} onChange={handleVersionChange} />
        }
      />

      {/* Layout grid */}
      {version === 'masculina' ? (
        // ── VERSÃO MASCULINA ─────────────────────────────────────────────────
        <div className="grid grid-cols-12 gap-6">
          {/* Coluna esquerda – 5 colunas */}
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-5">
            {/* Resumo */}
            <Card>
              <h2 className="mb-4 text-base font-semibold text-text-strong">Resumo do exercício</h2>
              {resumoContent}
            </Card>

            {/* Dicas de execução */}
            {tipsContent && (
              <Card>
                <h2 className="mb-4 text-base font-semibold text-text-strong">Dicas de execução</h2>
                {tipsContent}
              </Card>
            )}

            {/* Iniciar treino */}
            {startButton}
          </div>

          {/* Coluna direita – 7 colunas */}
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-7">
            {/* MuscleMap com legenda à esquerda */}
            <Card>
              <p className="mb-4 text-sm font-semibold text-text-strong">Mapa muscular</p>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <MuscleBody3D muscleGroups={exercise.muscle_groups} version={version} />
                <div className="flex flex-col gap-3">
                  {primaryMuscles.length > 0 && (
                    <div className="flex items-start gap-2">
                      <span className="mt-1 size-3 shrink-0 rounded-full bg-[#3b82f6]" />
                      <div>
                        <p className="text-xs font-semibold text-text-strong">Músculo principal</p>
                        <p className="text-xs text-text-muted">{primaryMuscles.map((m) => m.name).join(', ')}</p>
                      </div>
                    </div>
                  )}
                  {secondaryMuscles.length > 0 && (
                    <div className="flex items-start gap-2">
                      <span className="mt-1 size-3 shrink-0 rounded-full bg-[#93c5fd]" />
                      <div>
                        <p className="text-xs font-semibold text-text-strong">Músculos secundários</p>
                        <p className="text-xs text-text-muted">{secondaryMuscles.map((m) => m.name).join(' e ')}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* VideoCard */}
            <Card>
              <h2 className="mb-2 text-base font-semibold text-text-strong">Demonstração do exercício</h2>
              <p className="mb-4 text-sm text-text-muted">
                Veja a execução correta de {exercise.name} e evite lesões seguindo a técnica adequada.
              </p>
              {media.video_url ? (
                <a
                  href={media.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-primary-300 bg-surface px-4 py-2 text-sm font-semibold text-primary-600 transition hover:bg-primary-50"
                >
                  Assistir demonstração
                  <ArrowRight size={14} />
                </a>
              ) : (
                <p className="text-sm text-text-muted italic">Demonstração em vídeo não disponível para este exercício.</p>
              )}
            </Card>
          </div>
        </div>
      ) : (
        // ── VERSÃO FEMININA ──────────────────────────────────────────────────
        <div className="grid grid-cols-12 gap-6">
          {/* Coluna esquerda – 5 colunas */}
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-5">
            {/* Card único: resumo + músculos + dicas + botão */}
            <Card>
              <h2 className="mb-4 text-base font-semibold text-text-strong">Resumo do exercício</h2>
              {resumoContent}

              {/* Músculos trabalhados */}
              <div className="mt-5">
                <h3 className="mb-3 text-sm font-semibold text-text-strong">Músculos trabalhados</h3>
                <div className="flex flex-col gap-2">
                  {primaryMuscles.map((m) => (
                    <div key={m.slug} className="flex items-center gap-2">
                      <span className="size-3 shrink-0 rounded-full bg-[#3b82f6]" />
                      <span className="text-sm text-text">{m.name}</span>
                      <span className="text-xs text-text-muted">(principal)</span>
                    </div>
                  ))}
                  {secondaryMuscles.map((m) => (
                    <div key={m.slug} className="flex items-center gap-2">
                      <span className="size-3 shrink-0 rounded-full bg-[#93c5fd]" />
                      <span className="text-sm text-text">{m.name}</span>
                      <span className="text-xs text-text-muted">(secundário)</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dicas */}
              {tipsContent && (
                <div className="mt-5">
                  <h3 className="mb-3 text-sm font-semibold text-text-strong">Dicas de execução</h3>
                  {tipsContent}
                </div>
              )}
            </Card>

            {/* Iniciar treino */}
            {startButton}
          </div>

          {/* Coluna direita – 7 colunas */}
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-7">
            {/* MuscleMap com legenda "Músculos em destaque" à direita */}
            <Card>
              <p className="mb-4 text-sm font-semibold text-text-strong">Músculos em destaque</p>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <MuscleBody3D muscleGroups={exercise.muscle_groups} version={version} />
                <div className="flex flex-col gap-3">
                  {primaryMuscles.length > 0 && (
                    <div className="flex items-start gap-2">
                      <span className="mt-1 size-3 shrink-0 rounded-full bg-[#3b82f6]" />
                      <div>
                        <p className="text-xs font-semibold text-text-strong">Músculo principal</p>
                        <p className="text-xs text-text-muted">{primaryMuscles.map((m) => m.name).join(', ')}</p>
                      </div>
                    </div>
                  )}
                  {secondaryMuscles.length > 0 && (
                    <div className="flex items-start gap-2">
                      <span className="mt-1 size-3 shrink-0 rounded-full bg-[#93c5fd]" />
                      <div>
                        <p className="text-xs font-semibold text-text-strong">Músculos secundários</p>
                        <p className="text-xs text-text-muted">{secondaryMuscles.map((m) => m.name).join(' e ')}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Card info versão feminina */}
            <Card variant="muted">
              <div className="flex items-center gap-3">
                <span className="text-2xl">♀</span>
                <div>
                  <p className="text-sm font-semibold text-text-strong">Versão Feminina</p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    Esta versão foi adaptada para o público feminino, com foco em movimentos que priorizam
                    os grupos musculares mais trabalhados neste perfil.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
