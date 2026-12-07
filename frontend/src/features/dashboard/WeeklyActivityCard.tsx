import { useMemo } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Card } from '../../components/ui/Card'
import { WEEKDAY_LABELS } from './constants'
import type { Dashboard } from './types'

const AXIS_TICK = { fontSize: 11, fill: 'var(--color-text-muted)' }

export function WeeklyActivityCard({ weeklyActivity }: { weeklyActivity: Dashboard['weekly_activity'] }) {
  const chartData = useMemo(
    () =>
      weeklyActivity.map((item) => ({
        name: WEEKDAY_LABELS[item.weekday] ?? String(item.weekday),
        value: item.percent,
      })),
    [weeklyActivity],
  )

  return (
    <Card className="col-span-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 font-bold text-text-strong">Atividade semanal</h2>
        <span className="text-caption text-text-muted">Esta semana</span>
      </div>

      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={chartData} barCategoryGap="20%">
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={AXIS_TICK} />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(v: number) => `${v}%`}
            axisLine={false}
            tickLine={false}
            tick={AXIS_TICK}
            width={36}
          />
          <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} label={false} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}
