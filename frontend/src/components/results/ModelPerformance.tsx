import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useModelInfo } from '@/hooks/useApi'
import type { ModelInfoResponse } from '@/types/api'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatRupees, formatScientific } from '@/utils/format'

function metricList({ metrics }: ModelInfoResponse) {
  const list: [label: string, value: string, meaning: string][] = []
  if ('r2' in metrics)
    list.push(['R²', metrics.r2.toFixed(3), 'Share of price differences explained. 1 is perfect.'])
  if ('mae' in metrics)
    list.push(['Mean absolute error (MAE)', formatRupees(metrics.mae), 'Average size of a mistake.'])
  if ('rmse' in metrics)
    list.push(['Root mean squared error (RMSE)', formatRupees(metrics.rmse), 'Counts large mistakes more heavily.'])
  if ('mse' in metrics)
    list.push(['Mean squared error (MSE)', formatScientific(metrics.mse), 'RMSE squared, in rupees squared.'])
  if ('median_percent_error' in metrics)
    list.push(['Typical error', `${metrics.median_percent_error.toFixed(0)}%`, 'Half of estimates were closer than this.'])
  if ('within_20_percent' in metrics)
    list.push(['Within 20%', `${metrics.within_20_percent.toFixed(0)}%`, 'Share of test estimates this close to the listed price.'])
  return list
}

function Content() {
  const { data, error, isPending, isFetching, refetch } = useModelInfo()

  if (isPending) {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
        Loading model performance
      </p>
    )
  }

  if (!data) {
    return (
      <div role="alert" className="space-y-3 text-sm">
        <p>Could not load model performance. {getApiErrorMessage(error)}</p>
        <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  const metrics = metricList(data)
  if (!data.available || metrics.length === 0) {
    return <p className="text-sm text-muted-foreground">{data.message}</p>
  }

  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
      {metrics.map(([label, value, meaning]) => (
        <div key={label} className="flex flex-col">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 font-display text-xl font-bold break-words">{value}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{meaning}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ModelPerformance() {
  return (
    <section aria-labelledby="performance-heading" className="rounded-xl border bg-card p-6">
      <h2 id="performance-heading" className="text-lg font-semibold">
        Model performance
      </h2>
      <p className="mt-1 mb-5 text-sm text-muted-foreground">
        Measured on listings the model did not see in training. These describe the model overall, not one estimate.
      </p>
      <Content />
    </section>
  )
}
