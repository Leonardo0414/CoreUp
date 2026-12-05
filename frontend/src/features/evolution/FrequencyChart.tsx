import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { WorkoutFrequencyPoint } from '../../types/api'
import { ChartCard } from './ChartCard'
import { FrequencyTooltip } from './ChartTooltips'
import { AXIS_TICK, CHART_GRID, CHART_MARGIN, CHART_PRIMARY } from './chartTheme'

export function FrequencyChart({ data }: { data: WorkoutFrequencyPoint[] }) {
  return (
    <ChartCard title="Frequência de treinos" periodLabel="Últimas 4 semanas">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={CHART_MARGIN}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
          <XAxis dataKey="label_index" tick={AXIS_TICK} tickFormatter={(v: number) => `Sem ${v}`} />
          <YAxis tick={AXIS_TICK} domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} allowDecimals={false} />
          <Tooltip content={<FrequencyTooltip />} />
          <Bar dataKey="workouts" fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
