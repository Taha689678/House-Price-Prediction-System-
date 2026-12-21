import { PageHeader } from '@/components/PageHeader'

const sections = [
  { title: 'Goal', text: 'Predict house prices in Pakistan from property details, as an end-to-end academic data science project.' },
  { title: 'Algorithms to compare', text: 'Linear Regression, Decision Tree, Random Forest and Gradient Boosting. The best one is chosen from validation results, not assumed in advance.' },
  { title: 'How they are judged', text: 'MAE, MSE, RMSE, R² and cross-validation.' },
  { title: 'Technology', text: 'React and TypeScript in the browser, FastAPI on the server, and Scikit-learn for the model. There is no database in this version.' },
  { title: 'Current stage', text: 'The data is cleaned: 69,209 sale listings from 2018 and 2019 in five cities. Gradient Boosting performed best and is the model in use.' },
]

export function AboutPage() {
  return (
    <>
      <PageHeader title="About this project" description="What it does and how far it has come." />
      <dl className="max-w-2xl divide-y">
        {sections.map((section) => (
          <div key={section.title} className="py-4">
            <dt className="font-display font-semibold">{section.title}</dt>
            <dd className="mt-1 text-muted-foreground">{section.text}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
