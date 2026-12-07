/** Mock em memória do CRUD admin do catálogo (exercícios e grupos musculares). */
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { AdminExercise, AdminMuscleGroup, ExercisePayload, MuscleGroupPayload } from '../types/api'

function slugify(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function respond(data: unknown, status: number, config: InternalAxiosRequestConfig): AxiosResponse {
  return { data, status, statusText: String(status), headers: {}, config }
}

function invalid(errors: Record<string, string>, config: InternalAxiosRequestConfig): AxiosResponse {
  const entries = Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, [v]]))
  return respond({ message: Object.values(errors)[0], errors: entries }, 422, config)
}

const muscleGroups: AdminMuscleGroup[] = [
  'Peitoral', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Quadríceps', 'Posterior de coxa', 'Glúteos', 'Panturrilha', 'Abdômen',
].map((name, i) => ({ id: i + 1, slug: slugify(name), name, is_active: true, exercises_count: 0 }))

const seedExercises: [string, number, number][] = [
  ['Supino Reto', 1, 5], ['Supino Inclinado', 1, 3], ['Crucifixo com Halteres', 1, 3], ['Desenvolvimento Militar', 3, 5],
  ['Elevação Lateral', 3, 0], ['Tríceps na Polia', 5, 0], ['Tríceps Francês', 5, 0], ['Puxada Frontal', 2, 4],
  ['Remada Curvada', 2, 4], ['Rosca Direta', 4, 0], ['Rosca Martelo', 4, 0], ['Agachamento Livre', 6, 8],
  ['Leg Press', 6, 8], ['Stiff', 7, 8], ['Cadeira Flexora', 7, 0], ['Elevação Pélvica', 8, 7],
  ['Panturrilha em Pé', 9, 0], ['Prancha', 10, 0], ['Abdominal Supra', 10, 0],
]

let nextExerciseId = 1
const exercises: AdminExercise[] = seedExercises.map(([name, primary, secondary]) => {
  const groups = [{ id: primary, role: 'primary' as const }, ...(secondary ? [{ id: secondary, role: 'secondary' as const }] : [])]
  return buildExercise(nextExerciseId++, {
    name,
    description: null,
    unit: name === 'Prancha' ? 'seconds' : 'reps',
    suggested_sets_min: 3,
    suggested_sets_max: 4,
    suggested_reps_min: name === 'Prancha' ? 30 : 8,
    suggested_reps_max: name === 'Prancha' ? 60 : 12,
    tips: [],
    thumbnail_url: null,
    female_image_url: null,
    male_image_url: null,
    female_video_url: null,
    male_video_url: null,
    muscle_groups: groups,
    is_active: name !== 'Abdominal Supra',
  })
})

function buildExercise(id: number, payload: ExercisePayload): AdminExercise {
  return {
    id,
    slug: slugify(payload.name),
    ...payload,
    muscle_groups: payload.muscle_groups.map(({ id: groupId, role }) => {
      const group = muscleGroups.find((g) => g.id === groupId)
      return { id: groupId, slug: group?.slug ?? '', name: group?.name ?? '', role }
    }),
  }
}

function withCounts(group: AdminMuscleGroup): AdminMuscleGroup {
  return { ...group, exercises_count: exercises.filter((e) => e.muscle_groups.some((m) => m.id === group.id)).length }
}

function body<T>(config: InternalAxiosRequestConfig): T {
  return (typeof config.data === 'string' ? JSON.parse(config.data) : config.data) as T
}

export function mockAdminHandle(config: InternalAxiosRequestConfig): AxiosResponse | null {
  const url = config.url ?? ''
  const method = (config.method ?? 'get').toLowerCase()
  const params = (config.params ?? {}) as Record<string, string | number | undefined>

  const exerciseMatch = url.match(/\/exercises\/(\d+)$/)
  if (exerciseMatch && method !== 'get') {
    const index = exercises.findIndex((e) => e.id === Number(exerciseMatch[1]))
    if (index < 0) return respond({ message: 'Registro não encontrado.' }, 404, config)
    if (method === 'delete') {
      exercises[index] = { ...exercises[index], is_active: false }
      return respond('', 204, config)
    }
    const payload = body<ExercisePayload>(config)
    if (exercises.some((e, i) => i !== index && e.name.toLowerCase() === payload.name.toLowerCase())) {
      return invalid({ name: 'Já existe um exercício com este nome.' }, config)
    }
    exercises[index] = buildExercise(exercises[index].id, payload)
    return respond({ data: exercises[index] }, 200, config)
  }

  if (/\/exercises$/.test(url)) {
    if (method === 'post') {
      const payload = body<ExercisePayload>(config)
      if (exercises.some((e) => e.name.toLowerCase() === payload.name.toLowerCase())) {
        return invalid({ name: 'Já existe um exercício com este nome.' }, config)
      }
      const created = buildExercise(nextExerciseId++, payload)
      exercises.push(created)
      return respond({ data: created }, 201, config)
    }
    if (params.page === undefined) return null
    const search = String(params.search ?? '').toLowerCase()
    const muscle = String(params.muscle_group ?? '')
    const filtered = exercises
      .filter((e) => params.include_inactive || e.is_active)
      .filter((e) => !search || e.name.toLowerCase().includes(search))
      .filter((e) => !muscle || e.muscle_groups.some((m) => m.slug === muscle))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    const perPage = Number(params.per_page ?? 12)
    const lastPage = Math.max(1, Math.ceil(filtered.length / perPage))
    const page = Math.min(Number(params.page), lastPage)
    return respond(
      {
        data: filtered.slice((page - 1) * perPage, page * perPage),
        links: {},
        meta: { current_page: page, last_page: lastPage, per_page: perPage, total: filtered.length },
      },
      200,
      config,
    )
  }

  const groupMatch = url.match(/\/muscle-groups\/(\d+)$/)
  if (groupMatch) {
    const index = muscleGroups.findIndex((g) => g.id === Number(groupMatch[1]))
    if (index < 0) return respond({ message: 'Registro não encontrado.' }, 404, config)
    if (method === 'delete') {
      muscleGroups[index] = { ...muscleGroups[index], is_active: false }
      return respond('', 204, config)
    }
    const payload = body<MuscleGroupPayload>(config)
    if (muscleGroups.some((g, i) => i !== index && g.name.toLowerCase() === payload.name.toLowerCase())) {
      return invalid({ name: 'Já existe um grupo muscular com este nome.' }, config)
    }
    muscleGroups[index] = { ...muscleGroups[index], ...payload, slug: slugify(payload.name) }
    return respond({ data: withCounts(muscleGroups[index]) }, 200, config)
  }

  if (/\/muscle-groups$/.test(url)) {
    if (method === 'post') {
      const payload = body<MuscleGroupPayload>(config)
      if (muscleGroups.some((g) => g.name.toLowerCase() === payload.name.toLowerCase())) {
        return invalid({ name: 'Já existe um grupo muscular com este nome.' }, config)
      }
      const created = { id: muscleGroups.length + 1, slug: slugify(payload.name), exercises_count: 0, ...payload }
      muscleGroups.push(created)
      return respond({ data: created }, 201, config)
    }
    return respond({ data: muscleGroups.filter((g) => params.include_inactive || g.is_active).map(withCounts) }, 200, config)
  }

  return null
}
