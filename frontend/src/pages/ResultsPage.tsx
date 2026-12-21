import { Check, Copy, Info } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CountUp } from '@/components/CountUp'
import { PageHeader } from '@/components/PageHeader'
import { Photo } from '@/components/Photo'
import { Button } from '@/components/ui/button'
import { useModelInfo } from '@/hooks/useApi'
import type { ResultState } from '@/types/results'
import { formatDate, formatLakhCrore, formatRupees, withReadableDates } from '@/utils/format'
import { loadEstimate } from '@/utils/lastEstimate'

function Summary({ request, result }: ResultState) {
  const median = useModelInfo().data?.data.median_price_by_city?.[result.city]
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)
  const place = [result.sublocation, result.location, result.city].filter(Boolean).join(', ')
  const spread = result.price_high - result.price_low
  const position = spread > 0 ? ((result.predicted_price - result.price_low) / spread) * 100 : 50

  const details = [
    ['City', request.city],
    ['Locality', request.location],
    ...(request.sublocation ? [['Phase or block', request.sublocation]] : []),
    ['Property type', request.property_type],
    ['Area', `${request.area_marla} marla`],
    ['Bedrooms', request.bedrooms],
    ['Bathrooms', request.bathrooms],
  ]

  const copy = async () => {
    const text = `${request.area_marla} marla ${request.property_type} in ${place}: estimated asking price ${formatRupees(result.predicted_price)} (estimate only).`
    try {
      await navigator.clipboard.writeText(text)
      setCopied('yes')
    } catch {
      setCopied('no')
    }
    setTimeout(() => setCopied(null), 3000)
  }

  return (
    <>
      <section aria-labelledby="price-heading" className="bg-charcoal text-ivory">
        <div className="shell grid gap-10 pt-32 pb-16 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <h1 id="price-heading" className="text-2xl text-ivory/80 sm:text-3xl">
              Estimated asking price
            </h1>
            <p className="mt-4 font-display text-6xl leading-none tabular-nums sm:text-8xl">
              <CountUp value={result.predicted_price} format={formatLakhCrore} />
            </p>
            <p className="mt-4 text-xl text-champagne tabular-nums">{formatRupees(result.predicted_price)}</p>
            <p className="mt-2 text-ivory/70">{place}</p>
          </div>
          <div>
            <p className="text-sm text-ivory/70">Likely range</p>
            <div aria-hidden className="relative mt-4 h-1.5 bg-ivory/20">
              <div className="absolute inset-y-0 left-0 bg-champagne" style={{ width: `${position}%` }} />
              <div className="absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-charcoal bg-ivory" style={{ left: `${position}%` }} />
            </div>
            <p className="mt-3 font-semibold tabular-nums">
              {formatLakhCrore(result.price_low)} to {formatLakhCrore(result.price_high)}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/70">
              This is an estimate from advertised prices, not a guaranteed market price or a professional valuation.
              {result.typical_percent_error != null &&
                ` In our checks, half of our ${result.city} estimates were within ${result.typical_percent_error.toFixed(0)}% of the advertised price.`}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="champagne" size="lg">
                <Link to="/predict">Value another property</Link>
              </Button>
              <Button variant="outline" size="lg" onClick={copy}>
                {copied === 'yes' ? <Check aria-hidden /> : <Copy aria-hidden />}
                Copy summary
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="shell grid gap-14 py-16 lg:grid-cols-[1fr_1fr]">
        <section aria-labelledby="details-heading">
          <h2 id="details-heading" className="text-3xl">Your property</h2>
          <dl className="mt-6 border-t">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b py-3.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="space-y-8">
          <div className="h-56 overflow-hidden rounded-xl sm:h-72">
            <Photo name="poolside" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <dl className="grid grid-cols-2 gap-8">
            <div>
              <dt className="text-sm text-muted-foreground">Estimate per marla</dt>
              <dd className="mt-1 font-display text-3xl tabular-nums">
                {formatLakhCrore(result.predicted_price / request.area_marla)}
              </dd>
            </div>
            {median != null && (
              <div>
                <dt className="text-sm text-muted-foreground">Middle asking price in {result.city}, all homes</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{formatLakhCrore(median)}</dd>
              </div>
            )}
          </dl>
          <p data-testid="basis" className="text-sm leading-relaxed text-muted-foreground">
            Worked out from the size, rooms and location you gave, learning from advertised prices up to{' '}
            {formatDate(result.data_last_date)}, including {result.locality_listings.toLocaleString('en-PK')}{' '}
            adverts from {result.location}. Estimate version {result.model_version}.
          </p>
          <section aria-labelledby="limits-heading" className="rounded-xl bg-stone p-6">
            <h2 id="limits-heading" className="flex items-center gap-2 text-xl">
              <Info className="size-5" aria-hidden />
              Before you rely on it
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {result.warnings.map((warning) => (
                <li key={warning}>{withReadableDates(warning)}</li>
              ))}
              <li>Condition, age, corner position and finishing are not taken into account.</li>
            </ul>
          </section>
        </div>
      </div>

      {copied && (
        <p role="status" className="fixed right-5 bottom-5 z-50 rounded-md bg-charcoal px-4 py-3 text-sm text-ivory shadow-lg">
          {copied === 'yes' ? 'Summary copied' : 'Could not copy on this browser'}
        </p>
      )}
    </>
  )
}

export function ResultsPage() {
  // Router state is used first; the stored copy covers coming back from another page.
  const state = useLocation().state as Partial<ResultState> | null
  const estimate = state?.request && state.result?.warnings ? (state as ResultState) : state ? null : loadEstimate()

  if (estimate) return <Summary {...estimate} />

  return (
    <>
      <PageHeader title="No estimate yet" description="Describe a property and its estimate will appear here." />
      <div className="shell pb-24">
        <Button asChild size="lg">
          <Link to="/predict">Value a property</Link>
        </Button>
      </div>
    </>
  )
}
