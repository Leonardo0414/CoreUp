import { ArrowRight } from 'lucide-react'
import type { ExerciseDetail, ExerciseMedia, MuscleGroup } from '../../types/api'
import { Card } from '../../components/ui/Card'
import { MuscleMapSVG } from './MuscleMapSVG'

/** Séries e repetições sugeridas, mais a linha de grupos musculares. */
export function ExerciseSummary({ exercise }: { exercise: ExerciseDetail }) {
  const isSeconds = exercise.unit === 'seconds'
  const repsLabel = `${exercise.suggested_reps_min} – ${exercise.suggested_reps_max} ${isSeconds ? 'segundos' : 'repetições'}`
  const setsLabel = `${exercise.suggested_sets_min} – ${exercise.suggested_sets_max} séries`
  const muscleTagLine = exercise.muscle_groups.map((m) => m.name).join(' • ')

  return (
    <div className="flex flex-col gap-4">
      {muscleTagLine && <p className="text-sm text-text-muted">{muscleTagLine}</p>}
      <div className="grid grid-cols-2 gap-3">
        <SummaryStat label="Séries sugeridas" value={setsLabel} />
        <SummaryStat label={isSeconds ? 'Segundos sugeridos' : 'Repetições sugeridas'} value={repsLabel} />
      </div>
    </div>
  )
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-primary-50 p-3">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-text-strong">{value}</p>
    </div>
  )
}

/** Lista numerada de dicas de execução. */
export function TipsList({ tips }: { tips: string[] }) {
  return (
    <ol className="flex flex-col gap-2">
      {tips.map((tip, i) => (
        <li key={i} className="flex gap-3 text-sm text-text">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-600">
            {i + 1}
          </span>
          {tip}
        </li>
      ))}
    </ol>
  )
}

function splitMuscles(muscleGroups: MuscleGroup[]) {
  return {
    primary: muscleGroups.filter((m) => m.role === 'primary'),
    secondary: muscleGroups.filter((m) => m.role === 'secondary'),
  }
}

/** Card com o mapa muscular e a legenda de músculos principal/secundários. */
export function MuscleMapCard({ title, muscleGroups }: { title: string; muscleGroups: MuscleGroup[] }) {
  const { primary, secondary } = splitMuscles(muscleGroups)
  return (
    <Card>
      <p className="mb-4 text-sm font-semibold text-text-strong">{title}</p>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <MuscleMapSVG muscleGroups={muscleGroups} />
        <div className="flex flex-col gap-3">
          {primary.length > 0 && (
            <LegendItem
              dotClass="bg-[#3b82f6]"
              label="Músculo principal"
              names={primary.map((m) => m.name).join(', ')}
            />
          )}
          {secondary.length > 0 && (
            <LegendItem
              dotClass="bg-[#93c5fd]"
              label="Músculos secundários"
              names={secondary.map((m) => m.name).join(' e ')}
            />
          )}
        </div>
      </div>
    </Card>
  )
}

function LegendItem({ dotClass, label, names }: { dotClass: string; label: string; names: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className={`mt-1 size-3 shrink-0 rounded-full ${dotClass}`} />
      <div>
        <p className="text-xs font-semibold text-text-strong">{label}</p>
        <p className="text-xs text-text-muted">{names}</p>
      </div>
    </div>
  )
}

/** Lista de músculos trabalhados (versão feminina). */
export function WorkedMusclesList({ muscleGroups }: { muscleGroups: MuscleGroup[] }) {
  const { primary, secondary } = splitMuscles(muscleGroups)
  return (
    <div className="flex flex-col gap-2">
      {primary.map((m) => (
        <WorkedMuscle key={m.slug} name={m.name} dotClass="bg-[#3b82f6]" suffix="(principal)" />
      ))}
      {secondary.map((m) => (
        <WorkedMuscle key={m.slug} name={m.name} dotClass="bg-[#93c5fd]" suffix="(secundário)" />
      ))}
    </div>
  )
}

function WorkedMuscle({ name, dotClass, suffix }: { name: string; dotClass: string; suffix: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`size-3 shrink-0 rounded-full ${dotClass}`} />
      <span className="text-sm text-text">{name}</span>
      <span className="text-xs text-text-muted">{suffix}</span>
    </div>
  )
}

/** Card de demonstração em vídeo. */
export function VideoCard({ exerciseName, media }: { exerciseName: string; media: ExerciseMedia }) {
  return (
    <Card>
      <h2 className="mb-2 text-base font-semibold text-text-strong">Demonstração do exercício</h2>
      <p className="mb-4 text-sm text-text-muted">
        Veja a execução correta de {exerciseName} e evite lesões seguindo a técnica adequada.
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
  )
}

/** Card informativo da versão feminina. */
export function FemaleVersionInfoCard() {
  return (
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
  )
}
