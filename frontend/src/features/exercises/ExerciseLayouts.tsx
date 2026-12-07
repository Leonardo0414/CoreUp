import { Play } from 'lucide-react'
import type { ExerciseDetail, ExerciseMedia } from '../../types/api'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import {
  ExerciseSummary,
  FemaleVersionInfoCard,
  MuscleMapCard,
  TipsList,
  VideoCard,
  WorkedMusclesList,
} from './ExerciseSections'

function StartButton() {
  return (
    <Button disabled fullWidth icon={Play}>
      Iniciar treino
    </Button>
  )
}

/** Layout da versão masculina (tela 04). */
export function MaleLayout({ exercise, media }: { exercise: ExerciseDetail; media: ExerciseMedia }) {
  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 flex flex-col gap-4 lg:col-span-5">
        <Card>
          <h2 className="mb-4 text-base font-semibold text-text-strong">Resumo do exercício</h2>
          <ExerciseSummary exercise={exercise} />
        </Card>
        {exercise.tips.length > 0 && (
          <Card>
            <h2 className="mb-4 text-base font-semibold text-text-strong">Dicas de execução</h2>
            <TipsList tips={exercise.tips} />
          </Card>
        )}
        <StartButton />
      </div>
      <div className="col-span-12 flex flex-col gap-4 lg:col-span-7">
        <MuscleMapCard title="Mapa muscular" muscleGroups={exercise.muscle_groups} />
        <VideoCard exerciseName={exercise.name} media={media} />
      </div>
    </div>
  )
}

/** Layout da versão feminina (tela 05). */
export function FemaleLayout({ exercise }: { exercise: ExerciseDetail }) {
  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 flex flex-col gap-4 lg:col-span-5">
        <Card>
          <h2 className="mb-4 text-base font-semibold text-text-strong">Resumo do exercício</h2>
          <ExerciseSummary exercise={exercise} />
          <div className="mt-5">
            <h3 className="mb-3 text-sm font-semibold text-text-strong">Músculos trabalhados</h3>
            <WorkedMusclesList muscleGroups={exercise.muscle_groups} />
          </div>
          {exercise.tips.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-3 text-sm font-semibold text-text-strong">Dicas de execução</h3>
              <TipsList tips={exercise.tips} />
            </div>
          )}
        </Card>
        <StartButton />
      </div>
      <div className="col-span-12 flex flex-col gap-4 lg:col-span-7">
        <MuscleMapCard title="Músculos em destaque" muscleGroups={exercise.muscle_groups} />
        <FemaleVersionInfoCard />
      </div>
    </div>
  )
}
