import { FileSearch } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { ModelPerformance } from '@/components/results/ModelPerformance'
import { PriceSummaryCard } from '@/components/results/PriceSummaryCard'
import { PropertyDetails } from '@/components/results/PropertyDetails'
import { Button } from '@/components/ui/button'
import { useModelInfo } from '@/hooks/useApi'
import type { ResultState } from '@/types/results'

function Estimate({ request, result }: ResultState) {
  const typicalError = useModelInfo().data?.typical_percent_error

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <PriceSummaryCard request={request} result={result} typicalError={typicalError} />
        <PropertyDetails request={request} />
      </div>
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
      {state?.request && state.result ? (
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
