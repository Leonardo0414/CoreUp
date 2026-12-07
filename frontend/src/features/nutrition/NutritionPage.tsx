import { Apple, Flame, Plus, Target, TrendingUp, X } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { Select } from '../../components/ui/Select'
import { StatCard } from '../../components/ui/StatCard'
import { formatKcal, formatNumber, formatPercent, formatSigned } from '../../lib/format'
import type { Meal, MealType } from '../../types/api'
import { useCreateMeal, useUpdateMeal, useDeleteMeal, useMeals, useNutritionSummary } from './api'

const TODAY = new Date().toISOString().slice(0, 10)

const mealTypeLabels: Record<MealType, string> = {
  breakfast: 'Café da manhã',
  morning_snack: 'Lanche da manhã',
  lunch: 'Almoço',
  afternoon_snack: 'Lanche da tarde',
  dinner: 'Jantar',
  supper: 'Ceia',
}

const mealTypeOptions = (Object.keys(mealTypeLabels) as MealType[]).map((k) => ({
  value: k,
  label: mealTypeLabels[k],
}))

type FormState = {
  type: MealType | ''
  eaten_on: string
  eaten_at: string
  description: string
  calories: string
  protein_g: string
  carbs_g: string
  fat_g: string
}

const initialForm: FormState = {
  type: '',
  eaten_on: TODAY,
  eaten_at: '',
  description: '',
  calories: '',
  protein_g: '',
  carbs_g: '',
  fat_g: '',
}

export function NutritionPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<FormState>(initialForm)
  const [formError, setFormError] = useState<string | null>(null)

  const { data: summary } = useNutritionSummary()
  const { data: mealsData } = useMeals(TODAY)
  const createMeal = useCreateMeal()
  const updateMeal = useUpdateMeal()
  const deleteMeal = useDeleteMeal()
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null)

  function handleOpen() {
    setEditingMeal(null)
    setForm(initialForm)
    setFormError(null)
    setModalOpen(true)
  }

  function handleClose() {
    setModalOpen(false)
    setEditingMeal(null)
  }

  function handleEdit(meal: Meal) {
    setEditingMeal(meal)
    setForm({
      type: meal.type,
      eaten_on: meal.eaten_on,
      eaten_at: meal.eaten_at.slice(0, 5),
      description: meal.description ?? '',
      calories: String(meal.calories),
      protein_g: String(meal.protein_g ?? ''),
      carbs_g: String(meal.carbs_g ?? ''),
      fat_g: String(meal.fat_g ?? ''),
    })
    setFormError(null)
    setModalOpen(true)
  }

  async function handleDelete(meal: Meal) {
    if (!window.confirm('Deseja realmente excluir esta refeição?')) return

    try {
      await deleteMeal.mutateAsync(meal.id)
    } catch {
      window.alert('Não foi possível excluir a refeição.')
    }
  }

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!form.type) {
      setFormError('Selecione o tipo de refeição.')
      return
    }
    if (!form.eaten_at) {
      setFormError('Informe o horário da refeição.')
      return
    }
    const calories = Number(form.calories)
    if (!form.calories || isNaN(calories) || calories <= 0) {
      setFormError('Informe as calorias (valor maior que zero).')
      return
    }

    try {
      const payload = {
        type: form.type as MealType,
        eaten_on: form.eaten_on,
        eaten_at: form.eaten_at,
        description: form.description || undefined,
        calories,
        protein_g: form.protein_g ? Number(form.protein_g) : undefined,
        carbs_g: form.carbs_g ? Number(form.carbs_g) : undefined,
        fat_g: form.fat_g ? Number(form.fat_g) : undefined,
      }

      if (editingMeal) {
        await updateMeal.mutateAsync({ id: editingMeal.id, data: payload })
      } else {
        await createMeal.mutateAsync(payload)
      }
      handleClose()
    } catch {
      setFormError('Erro ao registrar refeição. Tente novamente.')
    }
  }

  const meals = mealsData?.data ?? []
  const totalMealKcal = mealsData?.meta.total_calories ?? 0

  const goalPercentChange = summary?.goal_percent_change_pp ?? 0
  const trendDirection = goalPercentChange >= 0 ? 'up' : 'down'

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Alimentação"
        icon={Apple}
        subtitle="Acompanhe suas calorias, macronutrientes e refeições do dia."
        action={
          <Button icon={Plus} onClick={handleOpen}>
            Registrar refeição
          </Button>
        }
      />

      {/* StatCards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Flame}
          tone="primary"
          label="Consumidas hoje"
          value={formatKcal(summary?.calories_consumed ?? 0)}
          progress={
            summary
              ? {
                  value: summary.goal_percent,
                  caption: `${formatPercent(summary.goal_percent)} da meta`,
                }
              : undefined
          }
        />
        <StatCard
          icon={Target}
          tone="primary"
          label="Meta diária"
          value={formatKcal(summary?.calorie_goal ?? 0)}
        />
        <StatCard
          icon={TrendingUp}
          tone="primary"
          label="% da meta"
          value={formatPercent(summary?.goal_percent ?? 0)}
          trend={
            summary
              ? {
                  direction: trendDirection,
                  value: `${formatSigned(summary.goal_percent_change_pp, 1)} pp`,
                  label: 'vs. ontem',
                }
              : undefined
          }
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Resumo — col-span-7 */}
        <Card className="col-span-12 flex flex-col gap-6 lg:col-span-7">
          <h2 className="text-h2 font-bold text-text-strong">Resumo da alimentação de hoje</h2>
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <ProgressRing
              value={summary?.goal_percent ?? 0}
              label="Calorias consumidas hoje"
              display={formatNumber(summary?.calories_consumed ?? 0)}
              unit="kcal"
              caption="total do dia"
              size={160}
            />
            <div className="flex-1 w-full">
              <h3 className="mb-4 text-item font-semibold text-text-strong">
                Distribuição de macronutrientes
              </h3>
              <div className="flex flex-col gap-4">
                {/* Proteínas */}
                <MacroRow
                  name="Proteínas"
                  grams={summary?.macros.protein.grams ?? 0}
                  percent={summary?.macros.protein.percent ?? 0}
                  color="#f59e0b"
                />
                {/* Carboidratos */}
                <MacroRow
                  name="Carboidratos"
                  grams={summary?.macros.carbs.grams ?? 0}
                  percent={summary?.macros.carbs.percent ?? 0}
                  color="#3b82f6"
                />
                {/* Gorduras */}
                <MacroRow
                  name="Gorduras"
                  grams={summary?.macros.fat.grams ?? 0}
                  percent={summary?.macros.fat.percent ?? 0}
                  color="#10b981"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Refeições do dia — col-span-5 */}
        <Card className="col-span-12 flex flex-col gap-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-h2 font-bold text-text-strong">Refeições do dia</h2>
            <Badge variant="primary">Total: {formatKcal(totalMealKcal)}</Badge>
          </div>

          {meals.length === 0 ? (
            <p className="py-8 text-center text-body text-text-muted">
              Nenhuma refeição registrada hoje.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {meals.map((meal) => (
                <li
                  key={meal.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3"
                >
                  {meal.image_url && (
                    <img
                      src={meal.image_url}
                      alt={mealTypeLabels[meal.type]}
                      className="size-12 shrink-0 rounded-md object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-item font-semibold text-text-strong">
                      {mealTypeLabels[meal.type]}
                      {meal.description && (
                        <span className="ml-1 font-normal text-text-muted">— {meal.description}</span>
                      )}
                    </p>
                    <p className="text-caption text-text-muted">{meal.eaten_at.slice(0, 5)}</p>
                  </div>
                  <span className="shrink-0 text-item font-semibold text-text-strong">
                    {formatKcal(meal.calories)}
                  </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(meal)}
                        className="rounded-lg border border-blue-200 px-2 py-1 text-xs text-blue-700"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(meal)}
                        disabled={deleteMeal.isPending}
                        className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600"
                      >
                        Excluir
                      </button>
                    </div>

                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose()
          }}
        >
          <Card className="w-full max-w-lg">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-h2 font-bold text-text-strong">{editingMeal ? 'Editar refeição' : 'Registrar refeição'}</h2>
              <Button variant="icon" size="sm" icon={X} onClick={handleClose} aria-label="Fechar" />
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-4">
                <FormField label="Tipo de refeição">
                  {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                    <Select
                      id={id}
                      invalid={invalid}
                      aria-describedby={ariaDescribedby}
                      options={mealTypeOptions}
                      placeholder="Selecione o tipo"
                      value={form.type}
                      onChange={(e) => setField('type', e.target.value as MealType | '')}
                    />
                  )}
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Data">
                    {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                      <Input
                        id={id}
                        invalid={invalid}
                        aria-describedby={ariaDescribedby}
                        type="date"
                        value={form.eaten_on}
                        onChange={(e) => setField('eaten_on', e.target.value)}
                      />
                    )}
                  </FormField>
                  <FormField label="Horário">
                    {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                      <Input
                        id={id}
                        invalid={invalid}
                        aria-describedby={ariaDescribedby}
                        type="time"
                        value={form.eaten_at}
                        onChange={(e) => setField('eaten_at', e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                <FormField label="Calorias (kcal)">
                  {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                    <Input
                      id={id}
                      invalid={invalid}
                      aria-describedby={ariaDescribedby}
                      type="number"
                      min={1}
                      placeholder="Ex: 450"
                      value={form.calories}
                      onChange={(e) => setField('calories', e.target.value)}
                    />
                  )}
                </FormField>

                <div className="grid grid-cols-3 gap-3">
                  <FormField label="Proteínas (g)">
                    {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                      <Input
                        id={id}
                        invalid={invalid}
                        aria-describedby={ariaDescribedby}
                        type="number"
                        min={0}
                        placeholder="Opcional"
                        value={form.protein_g}
                        onChange={(e) => setField('protein_g', e.target.value)}
                      />
                    )}
                  </FormField>
                  <FormField label="Carboidratos (g)">
                    {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                      <Input
                        id={id}
                        invalid={invalid}
                        aria-describedby={ariaDescribedby}
                        type="number"
                        min={0}
                        placeholder="Opcional"
                        value={form.carbs_g}
                        onChange={(e) => setField('carbs_g', e.target.value)}
                      />
                    )}
                  </FormField>
                  <FormField label="Gorduras (g)">
                    {({ id, invalid, 'aria-describedby': ariaDescribedby }) => (
                      <Input
                        id={id}
                        invalid={invalid}
                        aria-describedby={ariaDescribedby}
                        type="number"
                        min={0}
                        placeholder="Opcional"
                        value={form.fat_g}
                        onChange={(e) => setField('fat_g', e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                {formError && (
                  <p className="text-caption text-danger-600">{formError}</p>
                )}

                <div className="mt-2 flex justify-end gap-3">
                  <Button variant="outline" onClick={handleClose} type="button">
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    loading={createMeal.isPending || updateMeal.isPending}
                  >
            {editingMeal ? 'Salvar alterações' : 'Registrar'}
          </Button>
                </div>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}

type MacroRowProps = {
  name: string
  grams: number
  percent: number
  color: string
}

function MacroRow({ name, grams, percent, color }: MacroRowProps) {
  const clamped = Math.min(100, Math.max(0, percent))

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-item font-medium text-text-strong">{name}</span>
        <span className="text-caption text-text-muted">
          {formatNumber(grams)} g ({formatPercent(percent)})
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={name}
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-full bg-track"
      >
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}
