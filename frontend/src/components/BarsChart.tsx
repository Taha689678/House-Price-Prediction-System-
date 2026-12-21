import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface BarsChartProps {
  data: { name: string; value: number }[]
  format: (value: number) => string
  label: string
}

/** Horizontal bars for one measure, largest first. */
export function BarsChart({ data, format, label }: BarsChartProps) {
  const sorted = [...data].sort((a, b) => b.value - a.value)

  return (
    <div style={{ height: sorted.length * 52 + 40 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sorted} layout="vertical" margin={{ left: 0, right: 24 }}>
          <XAxis type="number" tickFormatter={format} axisLine={false} tickLine={false} tick={{ fill: 'var(--slate)', fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={100} axisLine={false} tickLine={false} tick={{ fill: 'var(--charcoal)', fontSize: 14 }} />
          <Tooltip
            cursor={{ fill: 'var(--stone)' }}
            formatter={(value) => format(Number(value))}
            contentStyle={{ borderRadius: 4, border: '1px solid var(--border)' }}
          />
          <Bar dataKey="value" name={label} fill="#4d5f53" barSize={22} radius={[0, 2, 2, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
