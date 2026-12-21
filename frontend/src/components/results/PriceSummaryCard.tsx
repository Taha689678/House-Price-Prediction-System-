import { MapPin, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import type { ResultState } from '@/types/results'
import { formatDate, formatLakhCrore, formatModelName, formatRupees } from '@/utils/format'

export function PriceSummaryCard({ result }: ResultState) {
  const place = [result.sublocation, result.location, result.city].filter(Boolean).join(', ')

  return (
    <section aria-labelledby="price-heading" className="rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
      <h2 id="price-heading" className="text-base font-medium opacity-80">
        Estimated asking price
      </h2>
      <p className="mt-2 font-display text-4xl font-bold break-words sm:text-6xl">
        {formatLakhCrore(result.predicted_price)}
      </p>
      <p className="mt-2 text-lg">{formatRupees(result.predicted_price)}</p>
      <p className="mt-3 text-sm opacity-80">
        Likely range {formatLakhCrore(result.price_low)} to {formatLakhCrore(result.price_high)}. About 8 in 10 test
        listings fell inside a range built this way.
      </p>

      <p className="mt-6 flex items-start gap-2">
        <MapPin className="mt-0.5 size-5 shrink-0" aria-hidden />
        <span>{place}</span>
      </p>
      <p className="mt-1 text-sm opacity-80">
        Model: {formatModelName(result.model_name)}, version {result.model_version}
      </p>

      <p className="mt-6 border-l-4 border-brass pl-4 text-sm">
        Data listed from {formatDate(result.data_first_date)} to {formatDate(result.data_last_date)}.
        {result.typical_percent_error != null &&
          ` In testing, half of ${result.city} estimates were within ${result.typical_percent_error.toFixed(0)}% of the listed price.`}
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
