import { BMI_CATEGORY_LABELS } from '../labels'

type BmiScaleProps = { bmi: number; category: string | null }

export function BmiScale({ bmi, category }: BmiScaleProps) {
  const bmiPercent = Math.min(100, Math.max(0, ((bmi - 15) / 20) * 100))

  return (
    <div className="mt-4">
      <div className="relative h-4 overflow-hidden rounded-full">
        <div className="flex h-full w-full">
          <div className="h-full bg-blue-200" style={{ width: '17.5%' }} />
          <div className="h-full bg-green-400" style={{ width: '32%' }} />
          <div className="h-full bg-yellow-400" style={{ width: '25%' }} />
          <div className="h-full bg-red-400" style={{ width: '25.5%' }} />
        </div>
        <div
          className="absolute top-0 h-full w-1 -translate-x-1/2 rounded bg-text-strong shadow"
          style={{ left: `${bmiPercent}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-caption text-text-muted">
        <span>Abaixo do peso</span>
        <span>Normal</span>
        <span>Sobrepeso</span>
        <span>Obesidade</span>
      </div>
      {category && (
        <p className="mt-2 text-sm font-medium text-text-strong">
          Classificação atual:{' '}
          <span className="text-primary-600">{BMI_CATEGORY_LABELS[category] ?? category}</span>
        </p>
      )}
    </div>
  )
}
