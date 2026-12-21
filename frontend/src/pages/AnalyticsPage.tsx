import { ChartColumn } from 'lucide-react'
import type { ReactNode } from 'react'
import { BarsChart } from '@/components/BarsChart'
import { DataTable } from '@/components/DataTable'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { ModelPerformance } from '@/components/results/ModelPerformance'
import { useModelInfo } from '@/hooks/useApi'
import type { ModelInfoResponse } from '@/types/api'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatCount, formatDate, formatLakhCrore, formatModelName, formatRupees } from '@/utils/format'

const FEATURE_NAMES: Record<string, string> = {
  area_marla: 'Area',
  location: 'Locality',
  sublocation: 'Phase or block',
  property_type: 'Property type',
  city: 'City',
  bedrooms: 'Bedrooms',
  bathrooms: 'Bathrooms',
}

const percent = (value?: number) => (value == null ? '-' : `${value.toFixed(1)}%`)
const money = (value?: number) => (value == null ? '-' : formatLakhCrore(value))
const share = (value?: number) => (value == null ? '-' : value.toFixed(3))

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Dashboard({ info }: { info: ModelInfoResponse }) {
  const { data, evaluation, comparison, feature_importance: importance } = info
  const facts = [
    ['Listings', data.rows == null ? '-' : formatCount(data.rows)],
    ['Cities', Object.keys(data.cities ?? {}).join(', ')],
    ['Localities', data.localities == null ? '-' : formatCount(data.localities)],
    ['Property types', Object.keys(data.property_types ?? {}).join(', ')],
    ['Median asking price', data.price ? formatRupees(data.price.median) : '-'],
    ['Listed between', data.first_date && data.last_date ? `${formatDate(data.first_date)} and ${formatDate(data.last_date)}` : '-'],
  ]
  const harder = [
    ['Main test (held-out listings)', info.metrics],
    ['Random split', evaluation.random_split],
    ['Newest 20% by date', evaluation.chronological],
    ['Localities not seen in training', evaluation.unseen_locality],
  ] as const

  return (
    <div className="space-y-6">
      <Section title="Data" note="Asking prices from property listings, not completed sales.">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-display font-bold break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Median asking price by city" note="The mix of property types differs between cities.">
        <BarsChart
          label="Median price"
          format={formatLakhCrore}
          data={Object.entries(data.median_price_by_city ?? {}).map(([name, value]) => ({ name, value }))}
        />
      </Section>

      <ModelPerformance />

      <Section
        title="Model comparison"
        note="Cross-validation on training listings. The model in use has the lowest mean absolute error."
      >
        <DataTable
          caption="Model comparison"
          columns={['Algorithm', 'Predicts', 'MAE', 'RMSE', 'R²']}
          rows={[...comparison]
            .sort((a, b) => a.mae - b.mae)
            .map((row) => [
              formatModelName(row.model),
              row.log_target ? 'log price' : 'price',
              money(row.mae),
              money(row.rmse),
              share(row.r2),
            ])}
        />
      </Section>

      <Section title="What the model relies on" note="How much the test error grows when one input is shuffled.">
        <BarsChart
          label="Increase in MAE"
          format={formatLakhCrore}
          data={Object.entries(importance).map(([key, value]) => ({ name: FEATURE_NAMES[key] ?? key, value }))}
        />
      </Section>

      <Section title="Accuracy by city" note="Test listings only.">
        <DataTable
          caption="Accuracy by city"
          columns={['City', 'Test listings', 'MAE', 'Typical error', 'R²']}
          rows={Object.entries(evaluation.by_city ?? {}).map(([city, scores]) => [
            city,
            formatCount(scores.rows),
            money(scores.mae),
            percent(scores.median_percent_error),
            share(scores.r2),
          ])}
        />
      </Section>

      <Section title="Harder tests" note="The same settings scored in stricter ways.">
        <DataTable
          caption="Harder tests"
          columns={['Test', 'MAE', 'Typical error', 'R²']}
          rows={harder
            .filter(([, scores]) => scores)
            .map(([name, scores]) => [name, money(scores?.mae), percent(scores?.median_percent_error), share(scores?.r2)])}
        />
      </Section>
    </div>
  )
}

export function AnalyticsPage() {
  const { data, error, isPending } = useModelInfo()

  return (
    <>
      <PageHeader title="Analytics" description="The data and the test results of the model in use. Nothing here is sample data." />
      {isPending ? (
        <p role="status" className="text-muted-foreground">Loading model information</p>
      ) : error ? (
        <EmptyState icon={ChartColumn} title="Model information unavailable">
          <p>{getApiErrorMessage(error)}</p>
        </EmptyState>
      ) : data.available ? (
        <Dashboard info={data} />
      ) : (
        <EmptyState icon={ChartColumn} title="No metrics yet">
          <p>{data.message}</p>
        </EmptyState>
      )}
    </>
  )
}
