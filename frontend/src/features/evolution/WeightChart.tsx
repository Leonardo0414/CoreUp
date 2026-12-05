import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatNumber } from '../../lib/format'
import type { WeightChartPoint } from '../../types/api'
import { ChartCard } from './ChartCard'
import { WeightTooltip } from './ChartTooltips'
import { AXIS_TICK, CHART_GRID, CHART_MARGIN, CHART_PRIMARY } from './chartTheme'
import { formatAxisDayMonth } from './utils'

export function WeightChart({ data }: { data: WeightChartPoint[] }) {
  return (
    <ChartCard title="Evolução do peso" periodLabel="Últimos 3 meses">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={CHART_MARGIN}>
          <defs>
            <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={CHART_PRIMARY} stopOpacity={0.25} />
              <stop offset="95%" stopColor={CHART_PRIMARY} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
          <XAxis
            dataKey="date"
            tick={AXIS_TICK}
            tickFormatter={formatAxisDayMonth}
            interval="preserveStartEnd"
          />
          <YAxis
            dataKey="weight_kg"
            tick={AXIS_TICK}
            tickFormatter={(v: number) => formatNumber(v, 1)}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<WeightTooltip />} />
          <Area
            type="monotone"
            dataKey="weight_kg"
            stroke={CHART_PRIMARY}
            strokeWidth={2}
            fill="url(#weightGradient)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
