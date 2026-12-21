import { ChartColumn } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { MetricsChart } from '@/components/MetricsChart'
import { PageHeader } from '@/components/PageHeader'
import { useModelInfo } from '@/hooks/useApi'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatModelName } from '@/utils/format'

export function AnalyticsPage() {
  const { data, error, isPending } = useModelInfo()

  return (
    <>
      <PageHeader title="Model analytics" description="Evaluation results of the trained model. Nothing here is sample data." />
      {isPending ? (
        <p className="text-muted-foreground">Loading model information</p>
      ) : error ? (
        <EmptyState icon={ChartColumn} title="Model information unavailable">
          <p>{getApiErrorMessage(error)}</p>
        </EmptyState>
      ) : data.available && Object.keys(data.metrics).length > 0 ? (
        <div className="rounded-xl border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">
            {formatModelName(data.model_name ?? '')}
            {'r2' in data.metrics && `, R² ${data.metrics.r2.toFixed(3)}`}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Scored on listings the model never saw during training.
            {data.typical_percent_error !== null &&
              ` Half of those estimates were within ${data.typical_percent_error.toFixed(0)}% of the listed price.`}
          </p>
          <MetricsChart metrics={data.metrics} />
        </div>
      ) : (
        <EmptyState icon={ChartColumn} title="No metrics yet">
          <p>{data.message}</p>
        </EmptyState>
      )}
    </>
  )
}
