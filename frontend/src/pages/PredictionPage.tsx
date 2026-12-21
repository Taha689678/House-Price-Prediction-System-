import { PageHeader } from '@/components/PageHeader'
import { PredictionForm } from '@/components/PredictionForm'

export function PredictionPage() {
  return (
    <>
      <PageHeader
        title="Value your property"
        description="Tell us where it is and what it is. The estimate reflects what sellers have been asking for similar homes."
      />
      <div className="shell pb-24">
        <PredictionForm />
      </div>
    </>
  )
}
