import { PageHeader } from '@/components/PageHeader'
import { PredictionForm } from '@/components/PredictionForm'

export function PredictionPage() {
  return (
    <>
      <PageHeader title="Estimate a price" description="Estimates come from asking prices in property listings, not from completed sales." />
      <PredictionForm />
    </>
  )
}
