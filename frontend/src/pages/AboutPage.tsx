import { PageHeader } from '@/components/PageHeader'
import { Photo } from '@/components/Photo'
import { Reveal } from '@/components/Reveal'
import { PHOTOS } from '@/content/photos'
import { useModelInfo } from '@/hooks/useApi'
import { formatCount, formatDate } from '@/utils/format'

export function AboutPage() {
  const info = useModelInfo().data
  const { rows, first_date: first, last_date: last } = info?.data ?? {}
  const byCity = Object.entries(info?.evaluation?.by_city ?? {})

  const sections = [
    {
      title: 'What the estimate is',
      text: 'A figure for what a home like yours could be advertised at. It learns from adverts for homes that differ in place, size, type and rooms.',
    },
    {
      title: 'Where the information comes from',
      text:
        rows != null && first && last
          ? `${formatCount(rows)} property adverts from Zameen.com, listed from ${formatDate(first)} to ${formatDate(last)} and collected by third parties. Most are from the last three months of that period.`
          : 'Property adverts from Zameen.com, collected by third parties.',
    },
    {
      title: 'What it cannot tell you',
      text: 'The price a home will actually sell for. It does not see condition, age, finishing, a corner or park-facing position, or legal status.',
    },
    {
      title: 'Before a real decision',
      text: 'Compare current adverts nearby, visit the property, and speak to a qualified valuer or a trusted local agent.',
    },
  ]

  return (
    <>
      <PageHeader title="About our estimates" description="How they are made, how close they come, and where they fall short." />
      <div className="shell">
        <div className="h-64 overflow-hidden rounded-xl sm:h-[28rem]">
          <Photo name="street" sizes="(min-width: 1280px) 1216px, 100vw" eager />
        </div>
      </div>

      <dl className="shell py-20">
        {sections.map((section) => (
          <Reveal key={section.title} className="grid gap-3 border-t py-8 md:grid-cols-[1fr_1.6fr]">
            <dt className="font-display text-2xl">{section.title}</dt>
            <dd className="max-w-2xl leading-relaxed text-muted-foreground">{section.text}</dd>
          </Reveal>
        ))}
      </dl>

      {byCity.length > 0 && (
        <section aria-labelledby="close-heading" className="bg-stone py-20">
          <div className="shell">
            <h2 id="close-heading" className="text-3xl sm:text-4xl">How close we come, city by city</h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              For each city, half of our test estimates were closer to the advertised price than the figure shown. The other half were further out.
            </p>
            <dl className="mt-10 grid gap-8 sm:grid-cols-3 lg:grid-cols-5">
              {byCity.map(([city, scores]) => (
                <div key={city} className="border-t border-charcoal/25 pt-4">
                  <dt className="text-sm font-semibold">{city}</dt>
                  <dd className="mt-1 font-display text-5xl tabular-nums">{scores.median_percent_error.toFixed(0)}%</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section aria-labelledby="credits-heading" className="shell py-16">
        <h2 id="credits-heading" className="text-2xl">Photo credits</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Photographs are illustrative and not of properties being valued. From Unsplash, by{' '}
          {Object.values(PHOTOS).map((photo) => photo.by).join(', ')}.
        </p>
      </section>
    </>
  )
}
