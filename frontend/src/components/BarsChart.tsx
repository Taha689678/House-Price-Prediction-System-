import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface BarsChartProps {
  data: { name: string; value: number }[]
  format: (value: number) => string
  label: string
}

/** Horizontal bars for one measure, largest first. */
export function BarsChart({ data, format, label }: BarsChartProps) {
  const sorted = [...data].sort((a, b) => b.value - a.value)

  return (
    <div style={{ height: sorted.length * 38 + 48 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sorted} layout="vertical" margin={{ left: 8, right: 16 }}>
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis type="number" tickFormatter={format} />
          <YAxis type="category" dataKey="name" width={150} />
          <Tooltip formatter={(value) => format(Number(value))} />
          <Bar dataKey="value" name={label} fill="var(--primary)" maxBarSize={22} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
