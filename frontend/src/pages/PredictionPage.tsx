import { PageHeader } from '@/components/PageHeader'
import { PredictionForm } from '@/components/PredictionForm'

export function PredictionPage() {
  return (
    <>
      <PageHeader title="Estimate a price" description="Estimates are based on asking prices listed in 2018 and 2019, so current prices will differ." />
      <PredictionForm />
    </>
  )
}
