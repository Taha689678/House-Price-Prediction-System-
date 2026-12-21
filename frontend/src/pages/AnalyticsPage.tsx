import { Link, useSearchParams } from 'react-router-dom'
import { BarsChart } from '@/components/BarsChart'
import { PageHeader } from '@/components/PageHeader'
import { Photo } from '@/components/Photo'
import { Reveal } from '@/components/Reveal'
import { Button } from '@/components/ui/button'
import { useLocalities, useModelInfo } from '@/hooks/useApi'
import type { ModelInfoResponse } from '@/types/api'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatCount, formatDate, formatLakhCrore } from '@/utils/format'

function CityDetail({ city, info }: { city: string; info: ModelInfoResponse }) {
  const localities = useLocalities(city)
  const busiest = [...(localities.data?.localities ?? [])].sort((a, b) => b.listings - a.listings).slice(0, 10)
  const most = busiest[0]?.listings ?? 1
  const types = Object.entries(info.coverage[city] ?? {})
    .filter(([type]) => info.supported[city]?.includes(type))
    .sort(([, a], [, b]) => b - a)

  return (
    <div className="mt-10 grid gap-14 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h3 className="text-2xl">Busiest localities in {city}</h3>
        <p className="mt-1 text-sm text-muted-foreground">By number of adverts we studied.</p>
        {localities.isPending ? (
          <div role="status" aria-label="Loading localities" className="mt-6 space-y-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="skeleton h-8" />
            ))}
          </div>
        ) : localities.isError ? (
          <p role="alert" className="mt-6">{getApiErrorMessage(localities.error)}</p>
        ) : (
          <ol className="mt-6 border-t">
            {busiest.map((place) => (
              <li key={place.name} className="relative flex items-center justify-between gap-4 border-b py-3">
                <span aria-hidden className="absolute inset-y-1.5 left-0 -z-10 bg-stone" style={{ width: `${(place.listings / most) * 100}%` }} />
                <span className="min-w-0 pl-2 font-semibold">{place.name}</span>
                <span className="text-sm text-muted-foreground tabular-nums">{formatCount(place.listings)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div>
        <h3 className="text-2xl">What we can value here</h3>
        <dl className="mt-6 border-t">
          {types.map(([type, count]) => (
            <div key={type} className="flex justify-between border-b py-3">
              <dt>{type}</dt>
              <dd className="text-muted-foreground tabular-nums">{formatCount(count)} adverts</dd>
            </div>
          ))}
        </dl>
        <Button asChild size="lg" className="mt-8">
          <Link to="/predict">Value a property</Link>
        </Button>
      </div>
    </div>
  )
}

function Markets({ info }: { info: ModelInfoResponse }) {
  const [params, setParams] = useSearchParams()
  const { data } = info
  const cities = Object.entries(data.cities ?? {}).sort(([, a], [, b]) => b - a).map(([name]) => name)
  const asked = params.get('city')
  const city = asked && cities.includes(asked) ? asked : cities[0]
  const facts = [
    ['Adverts studied', data.rows == null ? '—' : formatCount(data.rows)],
    ['Localities', data.localities == null ? '—' : formatCount(data.localities)],
    ['Middle asking price', data.price ? formatLakhCrore(data.price.median) : '—'],
    ['Latest advert', data.last_date ? formatDate(data.last_date) : '—'],
  ]

  return (
    <>
      <div className="shell">
        <dl className="grid gap-8 border-y py-8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-display text-3xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section aria-labelledby="price-heading" className="shell grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:items-center">
        <Reveal>
          <h2 id="price-heading" className="text-3xl sm:text-4xl">Asking prices by city</h2>
          <p className="mt-4 text-muted-foreground">
            The middle price: half of adverts ask more, half ask less. Cities differ in the sizes and types on sale.
          </p>
        </Reveal>
        <Reveal>
          <BarsChart
            label="Middle asking price"
            format={formatLakhCrore}
            data={Object.entries(data.median_price_by_city ?? {}).map(([name, value]) => ({ name, value }))}
          />
        </Reveal>
      </section>

      <section aria-labelledby="city-heading" className="shell pb-24">
        <h2 id="city-heading" className="text-3xl sm:text-4xl">Look inside a city</h2>
        <div role="group" aria-label="City" className="mt-6 flex flex-wrap gap-2 border-b pb-6">
          {cities.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === city}
              onClick={() => setParams({ city: name }, { replace: true })}
              className="cursor-pointer rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:border-charcoal aria-pressed:border-charcoal aria-pressed:bg-charcoal aria-pressed:text-ivory"
            >
              {name}
            </button>
          ))}
        </div>
        {city && <CityDetail city={city} info={info} />}
      </section>
    </>
  )
}

export function AnalyticsPage() {
  const { data, error, isPending } = useModelInfo()

  return (
    <>
      <PageHeader title="Property markets" description="What sellers have been asking, city by city. These are advertised prices, not completed sales." />
      {isPending ? (
        <div role="status" aria-label="Loading market figures" className="shell pb-24">
          <div className="skeleton h-72" />
        </div>
      ) : error || !data.available ? (
        <div className="shell pb-24">
          <p className="max-w-xl text-lg">
            Market figures are not available right now. {error ? getApiErrorMessage(error) : 'Please check back later.'}
          </p>
        </div>
      ) : (
        <Markets info={data} />
      )}
      <div className="h-64 sm:h-96">
        <Photo name="apartments" sizes="100vw" />
      </div>
    </>
  )
}
