import { FileSearch } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { ModelPerformance } from '@/components/results/ModelPerformance'
import { PriceSummaryCard } from '@/components/results/PriceSummaryCard'
import { PropertyDetails } from '@/components/results/PropertyDetails'
import { Button } from '@/components/ui/button'
import type { ResultState } from '@/types/results'

function Estimate({ request, result }: ResultState) {
  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <PriceSummaryCard request={request} result={result} />
        <PropertyDetails request={request} />
      </div>
      <section aria-labelledby="limits-heading" className="rounded-xl border-l-4 border-brass bg-card p-6">
        <h2 id="limits-heading" className="text-lg font-semibold">
          Before you use this number
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {result.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      </section>
      <ModelPerformance />
    </div>
  )
}

export function ResultsPage() {
  // Router state survives a page reload, so it may be missing or out of date.
  const state = useLocation().state as Partial<ResultState> | null

  return (
    <>
      <PageHeader title="Result" description="The latest estimate returned by the API." />
      {state?.request && state.result?.warnings ? (
        <Estimate request={state.request} result={state.result} />
      ) : (
        <EmptyState icon={FileSearch} title="No estimate yet">
          <p>Results appear here after the API returns a real prediction.</p>
          <Button asChild>
            <Link to="/predict">Estimate a price</Link>
          </Button>
        </EmptyState>
      )}
    </>
  )
}
