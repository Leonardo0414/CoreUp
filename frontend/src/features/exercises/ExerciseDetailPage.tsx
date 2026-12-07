import { MuscleBody3D } from './components/MuscleBody3D'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, Play, ArrowRight } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { VersionSelect } from './VersionSelect'
import { FemaleLayout, MaleLayout } from './ExerciseLayouts'
import { useExerciseDetail, useExerciseVersion } from './useExerciseDetail'

function StatusMessage({ children }: { children: string }) {
  return <div className="flex flex-1 items-center justify-center py-20 text-text-muted">{children}</div>
}

export function ExerciseDetailPage() {
  const { data: exercise, isLoading, isError, workoutId } = useExerciseDetail()

  if (isLoading) return <StatusMessage>Carregando exercício...</StatusMessage>
  if (isError || !exercise) return <StatusMessage>Exercício não encontrado.</StatusMessage>

  return <ExerciseDetailContent exercise={exercise} workoutId={workoutId} />
}

function ExerciseDetailContent({ exercise, workoutId }: { exercise: ExerciseDetail; workoutId?: number }) {
  const { version, setVersion } = useExerciseVersion(exercise)
  const backHref = workoutId ? `/treinos/${workoutId}` : '/treinos'
  const media = version === 'masculina' ? exercise.media.male : exercise.media.female

  return (
    <div className="flex flex-col gap-6">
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
        action={<VersionSelect version={version} onChange={setVersion} />}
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
