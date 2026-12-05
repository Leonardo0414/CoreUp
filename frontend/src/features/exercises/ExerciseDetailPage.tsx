import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import type { ExerciseDetail } from '../../types/api'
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
      {version === 'masculina' ? <MaleLayout exercise={exercise} media={media} /> : <FemaleLayout exercise={exercise} />}
    </div>
  )
}
