import { useState, type FormEvent } from 'react'
import type { BodyMeasurement } from '../../types/api'
import {
  useCreateBodyMeasurement,
  useUpdateBodyMeasurement,
  useDeleteBodyMeasurement,
  type BodyMeasurementInput,
} from './api'

type Props = {
  onClose: () => void
  measurement?: BodyMeasurement
}

function todayLocal() {
  const now = new Date()
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}

export function BodyMeasurementForm({ onClose, measurement }: Props) {
  const create = useCreateBodyMeasurement()
  const update = useUpdateBodyMeasurement()
  const remove = useDeleteBodyMeasurement()

  const [date, setDate] = useState(measurement?.measured_at ?? todayLocal())
  const [weight, setWeight] = useState(measurement ? String(measurement.weight_kg) : '')
  const [waist, setWaist] = useState(measurement?.waist_cm != null ? String(measurement.waist_cm) : '')
  const [arm, setArm] = useState(measurement?.arm_cm != null ? String(measurement.arm_cm) : '')
  const [thigh, setThigh] = useState(measurement?.thigh_cm != null ? String(measurement.thigh_cm) : '')
  const [height, setHeight] = useState('')
  const [error, setError] = useState('')

  async function handleDelete() {
    if (!measurement) return
    if (!window.confirm('Deseja realmente excluir esta avaliação corporal?')) return

    setError('')
    try {
      await remove.mutateAsync(measurement.id)
      onClose()
    } catch {
      setError('Não foi possível excluir a avaliação.')
    }
  }

  function optionalNumber(value: string): number | null {
    return value.trim() === '' ? null : Number(value)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const payload: BodyMeasurementInput = {
      measured_at: date,
      weight_kg: Number(weight),
      waist_cm: optionalNumber(waist),
      arm_cm: optionalNumber(arm),
      thigh_cm: optionalNumber(thigh),
      height_m: optionalNumber(height),
    }

    try {
      if (measurement) {
        await update.mutateAsync({ id: measurement.id, data: payload })
      } else {
        await create.mutateAsync(payload)
      }
      onClose()
    } catch {
      setError(
        'Não foi possível salvar a avaliação. Confira os valores e a data.'
      )
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <form
        onSubmit={save}
        className="my-auto flex w-full max-w-lg flex-col gap-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">
            {measurement ? 'Editar avaliação corporal' : 'Nova avaliação corporal'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            Fechar
          </button>
        </div>

        <label className="flex flex-col gap-1">
          Data da avaliação
          <input
            type="date"
            value={date}
            max={todayLocal()}
            required
            onChange={e => setDate(e.target.value)}
            className="rounded-lg border p-2"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            {
              label: 'Peso (kg)',
              value: weight,
              setter: setWeight,
              min: 30,
              max: 300,
              step: '0.1',
              required: true,
            },
            {
              label: 'Cintura (cm)',
              value: waist,
              setter: setWaist,
              min: 40,
              max: 200,
              step: '0.1',
              required: false,
            },
            {
              label: 'Braço (cm)',
              value: arm,
              setter: setArm,
              min: 15,
              max: 70,
              step: '0.1',
              required: false,
            },
            {
              label: 'Coxa (cm)',
              value: thigh,
              setter: setThigh,
              min: 25,
              max: 100,
              step: '0.1',
              required: false,
            },
            {
              label: 'Altura (m)',
              value: height,
              setter: setHeight,
              min: 1,
              max: 2.5,
              step: '0.01',
              required: false,
            },
          ].map(field => (
            <label
              key={field.label}
              className="flex flex-col gap-1"
            >
              {field.label}
              <input
                type="number"
                min={field.min}
                max={field.max}
                step={field.step}
                required={field.required}
                value={field.value}
                onChange={e => field.setter(e.target.value)}
                placeholder={field.required ? 'Obrigatório' : 'Opcional'}
                className="w-full rounded-lg border p-2"
              />
            </label>
          ))}
        </div>

        <p className="text-sm text-slate-500">
          Apenas o peso e a data são obrigatórios.
          Use ponto para separar as casas decimais, se necessário.
        </p>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={create.isPending || update.isPending || remove.isPending}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {create.isPending || update.isPending ? 'Salvando...' : measurement ? 'Salvar alterações' : 'Salvar avaliação'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-5 py-3"
          >
            Cancelar
          </button>
          {measurement && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={remove.isPending || update.isPending}
              className="rounded-lg border border-red-300 px-5 py-3 text-red-600 disabled:opacity-50"
            >
              {remove.isPending ? 'Excluindo...' : 'Excluir avaliação'}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
