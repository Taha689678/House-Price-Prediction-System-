import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatLakhCrore, formatRupees } from '@/utils/format'

/** Error metrics in rupees. R² is on a different scale, so it is shown separately. */
export function MetricsChart({ metrics }: { metrics: Record<string, number> }) {
  const data = ['mae', 'rmse']
    .filter((key) => key in metrics)
    .map((key) => ({ name: key.toUpperCase(), value: metrics[key] }))

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="name" />
          <YAxis width={90} tickFormatter={formatLakhCrore} />
          <Tooltip formatter={(value) => formatRupees(Number(value))} />
          <Bar dataKey="value" name="PKR" fill="var(--primary)" maxBarSize={72} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
