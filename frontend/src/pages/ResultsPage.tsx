import { FileSearch } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useModelInfo } from '@/hooks/useApi'
import type { PredictionRequest, PredictionResponse } from '@/types/api'
import { formatLakhCrore, formatModelName, formatRupees } from '@/utils/format'

interface ResultState {
  request: PredictionRequest
  result: PredictionResponse
}

export function ResultsPage() {
  const state = useLocation().state as ResultState | null
  const error = useModelInfo().data?.typical_percent_error

  return (
    <>
      <PageHeader title="Result" description="The latest estimate returned by the API." />
      {state ? (
        <Card className="max-w-xl">
          <CardContent>
            <p className="font-display text-5xl font-bold text-primary">{formatLakhCrore(state.result.predicted_price)}</p>
            <p className="mt-2 text-muted-foreground">{formatRupees(state.result.predicted_price)}</p>
            <p className="mt-6 text-sm">
              {state.request.area_marla} marla {state.request.property_type.toLowerCase()} in {state.request.location},{' '}
              {state.request.city}. Model: {formatModelName(state.result.model_name)}.
            </p>
            <p className="mt-4 border-l-4 border-brass pl-4 text-sm text-muted-foreground">
              Based on 2018 and 2019 asking prices.
              {error != null && ` In testing, half of estimates were within ${error.toFixed(0)}% of the listed price.`}
            </p>
          </CardContent>
        </Card>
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
