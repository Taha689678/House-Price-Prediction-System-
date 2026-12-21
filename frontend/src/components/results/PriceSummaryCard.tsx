import { MapPin, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import type { ResultState } from '@/types/results'
import { formatLakhCrore, formatModelName, formatRupees } from '@/utils/format'

interface PriceSummaryCardProps extends ResultState {
  typicalError: number | null | undefined
}

export function PriceSummaryCard({ request, result, typicalError }: PriceSummaryCardProps) {
  return (
    <section aria-labelledby="price-heading" className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
      <h2 id="price-heading" className="text-base font-medium opacity-80">
        Estimated price
      </h2>
      <p className="mt-2 font-display text-4xl font-bold break-words sm:text-6xl">
        {formatLakhCrore(result.predicted_price)}
      </p>
      <p className="mt-2 text-lg">{formatRupees(result.predicted_price)}</p>

      <p className="mt-6 flex items-start gap-2">
        <MapPin className="mt-0.5 size-5 shrink-0" aria-hidden />
        <span>
          {request.location}, {request.city}
        </span>
      </p>
      <p className="mt-1 text-sm opacity-80">Model: {formatModelName(result.model_name)}</p>

      <p className="mt-6 border-l-4 border-brass pl-4 text-sm">
        Based on 2018 and 2019 asking prices.
        {typicalError != null &&
          ` In testing, half of estimates were within ${typicalError.toFixed(0)}% of the listed price.`}
      </p>

      <Button asChild size="lg" variant="secondary" className="mt-6 w-full sm:w-auto">
        <Link to="/predict">
          <Plus aria-hidden />
          Make another prediction
        </Link>
      </Button>
    </section>
  )
}
