import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMonthAbbrev, formatNumber } from '../../lib/format'
import type { MonthlyPerformancePoint } from '../../types/api'
import { ChartCard } from './ChartCard'
import { PerformanceTooltip } from './ChartTooltips'
import { AXIS_TICK, CHART_GRID, CHART_MARGIN, CHART_PRIMARY, CHART_SECONDARY } from './chartTheme'

function legendLabel(value: string): string {
  return value === 'workouts' ? 'Treinos realizados' : 'Volume total (kg)'
}

export function PerformanceChart({ data }: { data: MonthlyPerformancePoint[] }) {
  return (
    <ChartCard title="Desempenho mensal" periodLabel="Últimos 3 meses">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={CHART_MARGIN}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
          <XAxis dataKey="month" tick={AXIS_TICK} tickFormatter={formatMonthAbbrev} />
          <YAxis yAxisId="left" tick={AXIS_TICK} allowDecimals={false} />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={AXIS_TICK}
            tickFormatter={(v: number) => formatNumber(v, 0)}
          />
          <Tooltip content={<PerformanceTooltip />} />
          <Legend wrapperStyle={{ fontSize: '10px' }} formatter={legendLabel} />
          <Bar
            yAxisId="left"
            dataKey="workouts"
            fill={CHART_PRIMARY}
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="volume_kg"
            stroke={CHART_SECONDARY}
            strokeWidth={2}
            dot={{ r: 4, fill: CHART_SECONDARY }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
