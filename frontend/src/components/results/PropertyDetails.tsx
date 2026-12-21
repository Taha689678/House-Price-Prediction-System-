import type { PredictionRequest } from '@/types/api'

export function PropertyDetails({ request }: { request: PredictionRequest }) {
  const details = [
    ['City', request.city],
    ['Locality', request.location],
    ...(request.sublocation ? [['Phase or block', request.sublocation]] : []),
    ['Property type', request.property_type],
    ['Area', `${request.area_marla} marla`],
    ['Bedrooms', request.bedrooms],
    ['Bathrooms', request.bathrooms],
  ]

  return (
    <section aria-labelledby="details-heading" className="rounded-xl border bg-card p-6">
      <h2 id="details-heading" className="text-lg font-semibold">
        Property details
      </h2>
      <dl className="mt-3 divide-y">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2.5 text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
