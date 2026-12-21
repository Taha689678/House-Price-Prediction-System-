import { PageHeader } from '@/components/PageHeader'
import { useModelInfo } from '@/hooks/useApi'
import { formatCount, formatDate, formatModelName } from '@/utils/format'

const sections = [
  { title: 'Goal', text: 'Predict house prices in Pakistan from property details, as an end-to-end academic data science project.' },
  { title: 'Algorithms compared', text: 'Linear Regression, Decision Tree, Random Forest, Gradient Boosting and Histogram Gradient Boosting. The best one is chosen from cross-validation results.' },
  { title: 'How they are judged', text: 'Error in rupees (MAE and RMSE), R², typical percentage error and cross-validation.' },
  { title: 'Technology', text: 'React and TypeScript in the browser, FastAPI on the server, and Scikit-learn for the model. There is no database in this version.' },
  { title: 'Limits', text: 'Prices are what sellers asked, not what buyers paid. An estimate is not a property valuation.' },
]

export function AboutPage() {
  const model = useModelInfo().data
  const { rows, first_date: first, last_date: last } = model?.data ?? {}
  const all =
    rows != null && first && last && model?.model_name
      ? [
          ...sections,
          {
            title: 'Current data and model',
            text: `${formatCount(rows)} listings listed from ${formatDate(first)} to ${formatDate(last)}. ${formatModelName(model.model_name)} is the model in use.`,
          },
        ]
      : sections

  return (
    <>
      <PageHeader title="About this project" description="What it does, how it was built and where it falls short." />
      <dl className="max-w-2xl divide-y">
        {all.map((section) => (
          <div key={section.title} className="py-4">
            <dt className="font-display font-semibold">{section.title}</dt>
            <dd className="mt-1 text-muted-foreground">{section.text}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
