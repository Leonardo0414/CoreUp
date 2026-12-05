import { Apple, Plus } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { useMeals, useNutritionSummary } from './api'
import { MealFormModal } from './MealFormModal'
import { MealList } from './MealList'
import { NutritionStats } from './NutritionStats'
import { NutritionSummaryCard } from './NutritionSummaryCard'
import { TODAY, useMealForm } from './useMealForm'

export function NutritionPage() {
  const { data: summary } = useNutritionSummary()
  const { data: mealsData } = useMeals(TODAY)
  const mealForm = useMealForm()

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Alimentação"
        icon={Apple}
        subtitle="Acompanhe suas calorias, macronutrientes e refeições do dia."
        action={
          <Button icon={Plus} onClick={mealForm.open}>
            Registrar refeição
          </Button>
        }
      />

      <NutritionStats summary={summary} />

      <div className="grid grid-cols-12 gap-6">
        <NutritionSummaryCard summary={summary} />
        <MealList
          meals={mealsData?.data ?? []}
          totalCalories={mealsData?.meta.total_calories ?? 0}
        />
      </div>

      {mealForm.isOpen && (
        <MealFormModal
          form={mealForm.form}
          error={mealForm.error}
          isPending={mealForm.isPending}
          onFieldChange={mealForm.setField}
          onSubmit={mealForm.submit}
          onClose={mealForm.close}
        />
      )}
    </div>
  )
}
