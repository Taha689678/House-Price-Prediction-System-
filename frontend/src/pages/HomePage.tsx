import { Link } from 'react-router-dom'
import { PlotPlan } from '@/components/PlotPlan'
import { Button } from '@/components/ui/button'
import { useModelInfo } from '@/hooks/useApi'
import { formatCount, formatDate } from '@/utils/format'

const steps = [
  { title: 'Describe the property', text: 'City, locality, type, area in marla and rooms.' },
  { title: 'The model estimates', text: 'The same preprocessing used in training is applied to your values.' },
  { title: 'Read the result', text: 'A price in rupees, with the name of the model that produced it.' },
]

export function HomePage() {
  const { data: model } = useModelInfo()

  return (
    <>
      <section className="grid items-center gap-12 py-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="text-5xl leading-[1.05] font-bold sm:text-6xl">What is a house in Pakistan worth?</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Enter the details of a property and get a machine learning estimate of its price.
          </p>
          {model?.data.rows != null && model.data.last_date && (
            <p className="mt-4 max-w-xl text-sm text-muted-foreground">
              Built from {formatCount(model.data.rows)} listings in {Object.keys(model.data.cities ?? {}).length} cities,
              listed up to {formatDate(model.data.last_date)}.
            </p>
          )}
          <Button asChild size="lg" className="mt-8">
            <Link to="/predict">Estimate a price</Link>
          </Button>
          {model && !model.available && <p className="mt-6 max-w-xl border-l-4 border-brass pl-4 text-sm">{model.message}</p>}
        </div>
        <PlotPlan marla={5} />
      </section>

      <section className="mt-14 border-t pt-10">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="font-display text-3xl font-bold text-brass">{index + 1}</span>
              <h3 className="mt-2 font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
