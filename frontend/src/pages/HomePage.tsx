import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CountUp } from '@/components/CountUp'
import { Photo } from '@/components/Photo'
import { PlotPlan } from '@/components/PlotPlan'
import { Reveal } from '@/components/Reveal'
import { Maquette } from '@/components/maquette/Maquette'
import { Button } from '@/components/ui/button'
import { useModelInfo } from '@/hooks/useApi'
import { formatCount, formatDate, formatLakhCrore } from '@/utils/format'

const steps = [
  { title: 'Say where it is', text: 'Choose the city, then the society, sector or scheme. Add the phase or block if you know it.' },
  { title: 'Describe the home', text: 'House or flat, its size in marla, and how many bedrooms and bathrooms it has.' },
  { title: 'Read your estimate', text: 'A price in rupees with a likely range, and a plain note on how far to trust it.' },
]

const features = [
  { title: 'Down to the locality', text: 'The same 10 marla is priced differently from one society to the next, so the locality matters.' },
  { title: 'A range, not just a number', text: 'Every estimate comes with a lower and upper figure, because no two homes are alike.' },
  { title: 'Honest about gaps', text: 'If we do not have enough information about a place or a property type, we say so instead of guessing.' },
]

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
})

function Hero() {
  const { data: info } = useModelInfo()
  const data = info?.data
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const drift = useTransform(scrollY, [0, 800], [0, reduced ? 0 : 120])

  const stats: [string, number | undefined][] = [
    ['adverts studied', data?.rows],
    ['localities covered', data?.localities],
    ['cities', data?.cities && Object.keys(data.cities).length],
  ]

  return (
    <section className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-charcoal text-ivory">
      <m.div className="absolute inset-0" style={{ y: drift }}>
        <Photo name="villa-night" sizes="100vw" eager className="object-[65%_center]" />
      </m.div>
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-black/10" />
      <div className="absolute inset-0 bg-linear-to-r from-black/65 via-black/25 to-transparent" />

      <div className="shell relative pt-32 pb-10">
        <m.h1 {...enter(0.05)} className="max-w-4xl text-[2.75rem] leading-[1.04] sm:text-7xl lg:text-[5.5rem]">
          Discover what your property could be worth.
        </m.h1>
        <m.p {...enter(0.18)} className="mt-6 max-w-xl text-lg text-ivory/85">
          Price estimates for homes across Pakistan, based on location, size and rooms, and on what sellers are asking.
        </m.p>
        <m.div {...enter(0.28)} className="mt-9 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="champagne">
            <Link to="/predict">Value my property</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/analytics">Explore city prices</Link>
          </Button>
        </m.div>

        <div className="mt-14 flex flex-col gap-6 border-t border-ivory/25 pt-6 sm:flex-row sm:items-end sm:justify-between">
          <dl className="grid min-h-20 grid-cols-3 gap-x-4 sm:flex sm:min-h-16 sm:gap-x-12">
            {stats.map(
              ([label, value]) =>
                value != null && (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="text-sm text-ivory/70">{label}</dt>
                    <dd className="font-display text-3xl tabular-nums">
                      <CountUp value={value} format={formatCount} />
                    </dd>
                  </div>
                ),
            )}
          </dl>
          <p className="min-h-5 text-sm text-ivory/70">{data?.last_date && `Prices advertised up to ${formatDate(data.last_date)}`}</p>
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const [marla, setMarla] = useState(10)
  return (
    <section aria-labelledby="how-heading" className="shell grid gap-12 py-24 lg:grid-cols-2 lg:items-center lg:py-32">
      <div>
        <Reveal>
          <h2 id="how-heading" className="text-4xl sm:text-5xl">Three questions, one estimate</h2>
        </Reveal>
        <ol className="mt-10">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t py-6 last:border-b">
              <Reveal delay={index * 0.08} className="grid grid-cols-[3rem_1fr] gap-2">
                <span className="font-display text-2xl text-[#7d6134]">{index + 1}</span>
                <div>
                  <h3 className="text-2xl">{step.title}</h3>
                  <p className="mt-2 max-w-md text-muted-foreground">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
      <Reveal>
        <div className="rounded-xl bg-linear-to-b from-stone to-[#d6d1c3]">
          <Maquette
            marla={marla}
            floors={marla < 5 ? 1 : marla < 20 ? 2 : 3}
            kind="house"
            label="3D illustration of a house. Move the pointer over it to turn it."
            className="block h-80 w-full touch-pan-y sm:h-[30rem]"
            fallback={<div className="flex justify-center p-10"><PlotPlan marla={marla} /></div>}
          />
        </div>
        <div role="group" aria-label="Plot size shown" className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-2 text-muted-foreground">Try a plot size</span>
          {[5, 10, 20, 40].map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={size === marla}
              onClick={() => setMarla(size)}
              className="cursor-pointer rounded-md border px-3 py-1.5 font-semibold transition-colors hover:border-charcoal aria-pressed:border-charcoal aria-pressed:bg-charcoal aria-pressed:text-ivory"
            >
              {size < 20 ? `${size} marla` : `${size / 20} kanal`}
            </button>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

function Cities() {
  const data = useModelInfo().data?.data
  const cities = Object.entries(data?.median_price_by_city ?? {}).sort(([, a], [, b]) => b - a)

  return (
    <section aria-labelledby="cities-heading" className="bg-charcoal py-24 text-ivory lg:py-32">
      <div className="shell grid gap-14 lg:grid-cols-[1fr_1.3fr]">
        <Reveal>
          <h2 id="cities-heading" className="text-4xl sm:text-5xl">Property markets across Pakistan</h2>
          <p className="mt-5 max-w-md text-ivory/70">
            The middle asking price in each city, across all home types. Choose one to see its busiest localities.
          </p>
          <figure className="mt-10 hidden lg:block">
            <div className="h-72 overflow-hidden rounded-xl">
              <Photo name="islamabad" sizes="40vw" className="transition-transform duration-700 hover:scale-105" />
            </div>
            <figcaption className="mt-2 text-sm text-ivory/60">Islamabad</figcaption>
          </figure>
        </Reveal>
        {cities.length > 0 ? (
          <ul className="border-t border-ivory/20">
            {cities.map(([city, median], index) => (
              <li key={city} className="border-b border-ivory/20">
                <Reveal delay={index * 0.05}>
                  <Link to={`/analytics?city=${city}`} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-7">
                    <span className="font-display text-3xl transition-[color,transform] duration-300 group-hover:translate-x-2 group-hover:text-champagne sm:text-5xl">
                      {city}
                    </span>
                    <span className="text-lg text-ivory/80 tabular-nums">{formatLakhCrore(median)}</span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ivory/70">City prices will appear here when the service is reachable.</p>
        )}
      </div>
    </section>
  )
}

function Features() {
  return (
    <section aria-labelledby="features-heading" className="shell py-24 lg:py-32">
      <Reveal>
        <h2 id="features-heading" className="max-w-2xl text-4xl sm:text-5xl">Made for a decision that matters</h2>
      </Reveal>
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <Reveal className="h-72 overflow-hidden rounded-xl sm:h-[28rem] lg:col-span-7">
          <Photo name="courtyard" sizes="(min-width: 1024px) 58vw, 100vw" />
        </Reveal>
        <dl className="lg:col-span-5 lg:pl-4">
          {features.map((feature, index) => (
            <div key={feature.title} className="border-t py-6 first:border-t-0 first:pt-0">
              <Reveal delay={index * 0.08}>
                <dt className="font-display text-2xl">{feature.title}</dt>
                <dd className="mt-2 text-muted-foreground">{feature.text}</dd>
              </Reveal>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Accuracy() {
  const { data: info } = useModelInfo()
  const typical = info?.metrics?.median_percent_error
  const coverage = info?.evaluation?.range?.test_coverage_percent
  if (typical == null || coverage == null) return null

  return (
    <section aria-labelledby="accuracy-heading" className="bg-stone py-24">
      <div className="shell grid gap-12 md:grid-cols-3 md:items-end">
        <Reveal>
          <h2 id="accuracy-heading" className="text-3xl sm:text-4xl">How close do we get?</h2>
          <p className="mt-4 text-muted-foreground">
            We check ourselves against adverts held back for testing. These are the results, including the misses.
          </p>
        </Reveal>
        <Reveal delay={0.08} className="border-t border-charcoal/25 pt-5">
          <p className="font-display text-6xl tabular-nums">{typical.toFixed(0)}%</p>
          <p className="mt-2">Half of our estimates were closer than this to the advertised price.</p>
        </Reveal>
        <Reveal delay={0.16} className="border-t border-charcoal/25 pt-5">
          <p className="font-display text-6xl tabular-nums">{Math.round(coverage / 10)} in 10</p>
          <p className="mt-2">advertised prices fell inside the range we would have shown.</p>
        </Reveal>
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="relative overflow-hidden bg-charcoal py-32 text-ivory">
      <div className="absolute inset-0">
        <Photo name="palms" sizes="100vw" />
      </div>
      <div className="absolute inset-0 bg-black/60" />
      <Reveal className="shell relative">
        <h2 className="max-w-2xl text-4xl sm:text-6xl">Start with your own address.</h2>
        <p className="mt-5 max-w-lg text-ivory/85">It takes under a minute, and there is nothing to sign up for.</p>
        <Button asChild size="lg" variant="ivory" className="mt-9">
          <Link to="/predict">Value my property</Link>
        </Button>
      </Reveal>
    </section>
  )
}

export function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Cities />
      <Features />
      <Accuracy />
      <Closing />
    </>
  )
}
