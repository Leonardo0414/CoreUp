import { useParams, useSearchParams } from 'react-router'
import { useExercise } from './api'
import type { ExerciseDetail } from '../../types/api'
import type { Version } from './VersionSelect'

function parseId(value: string | null | undefined): number | undefined {
  return value ? parseInt(value, 10) : undefined
}

function isVersion(value: string | null): value is Version {
  return value === 'masculina' || value === 'feminina'
}

/** Lê ids da rota/query e busca o exercício. */
export function useExerciseDetail() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const [searchParams] = useSearchParams()
  const id = parseId(exerciseId)
  const workoutId = parseId(searchParams.get('workout_id'))
  const query = useExercise(id, workoutId)
  return { ...query, workoutId }
}

/** Versão (masculina/feminina) sincronizada com o parâmetro `versao` da URL. */
export function useExerciseVersion(exercise: ExerciseDetail) {
  const [searchParams, setSearchParams] = useSearchParams()
  const defaultVersion: Version = exercise.default_version === 'male' ? 'masculina' : 'feminina'
  const raw = searchParams.get('versao')
  const version: Version = isVersion(raw) ? raw : defaultVersion

  function setVersion(v: Version) {
    const next = new URLSearchParams(searchParams)
    next.set('versao', v)
    setSearchParams(next, { replace: true })
  }

  return { version, setVersion }
}
