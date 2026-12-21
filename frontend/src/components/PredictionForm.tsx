import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, TriangleAlert } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { FormField } from '@/components/FormField'
import { PlotPlan } from '@/components/PlotPlan'
import { predictionSchema, type PredictionFormValues } from '@/components/predictionSchema'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePrediction } from '@/hooks/useApi'
import { CITIES, PROPERTY_TYPES } from '@/types/options'
import { getApiErrorMessage } from '@/utils/apiError'

const selectClass =
  'h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring'

export function PredictionForm() {
  const navigate = useNavigate()
  const prediction = usePrediction()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<PredictionFormValues>({
    resolver: zodResolver(predictionSchema),
    defaultValues: { location: '' },
  })
  const area = useWatch({ control, name: 'area_marla' })

  const onSubmit = handleSubmit((request) => {
    prediction.mutate(request, {
      onSuccess: (result) => navigate('/results', { state: { request, result } }),
    })
  })

  const field = (name: keyof PredictionFormValues) => ({
    id: name,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const number = { valueAsNumber: true } as const

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-xl border bg-card p-6 sm:grid-cols-2">
        <FormField id="city" label="City" error={errors.city?.message}>
          <select className={selectClass} {...field('city')} {...register('city')}>
            <option value="">Choose one</option>
            {CITIES.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </FormField>
        <FormField id="location" label="Area or society" error={errors.location?.message}>
          <Input {...field('location')} {...register('location')} />
        </FormField>
        <FormField id="property_type" label="Property type" error={errors.property_type?.message}>
          <select className={selectClass} {...field('property_type')} {...register('property_type')}>
            <option value="">Choose one</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </FormField>
        <FormField id="area_marla" label="Area (marla)" error={errors.area_marla?.message}>
          <Input type="number" step="any" min="0" {...field('area_marla')} {...register('area_marla', number)} />
        </FormField>
        <FormField id="bedrooms" label="Bedrooms" error={errors.bedrooms?.message}>
          <Input type="number" min="0" {...field('bedrooms')} {...register('bedrooms', number)} />
        </FormField>
        <FormField id="bathrooms" label="Bathrooms" error={errors.bathrooms?.message}>
          <Input type="number" min="0" {...field('bathrooms')} {...register('bathrooms', number)} />
        </FormField>

        <div className="space-y-4 sm:col-span-2">
          {prediction.isError && (
            <div role="alert" className="flex gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
              <TriangleAlert className="size-5 shrink-0 text-destructive" aria-hidden />
              <p>{getApiErrorMessage(prediction.error)}</p>
            </div>
          )}
          <Button type="submit" size="lg" disabled={prediction.isPending}>
            {prediction.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            Estimate price
          </Button>
        </div>
      </form>

      <aside className="lg:pt-2">
        <h2 className="mb-3 text-lg font-semibold">Plot size</h2>
        <PlotPlan marla={area} />
      </aside>
    </div>
  )
}
