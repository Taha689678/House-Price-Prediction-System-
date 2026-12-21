import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, TriangleAlert } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { FormField } from '@/components/FormField'
import { PlotPlan } from '@/components/PlotPlan'
import { predictionSchema, type PredictionFormValues } from '@/components/predictionSchema'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLocalities, useModelInfo, usePrediction } from '@/hooks/useApi'
import { CITIES, PROPERTY_TYPES } from '@/types/options'
import { getApiErrorMessage } from '@/utils/apiError'
import { findName } from '@/utils/localities'

const selectClass =
  'h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring'

export function PredictionForm() {
  const navigate = useNavigate()
  const prediction = usePrediction()
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<PredictionFormValues>({
    resolver: zodResolver(predictionSchema),
    defaultValues: { location: '', sublocation: '' },
  })
  const [area, city, location] = useWatch({ control, name: ['area_marla', 'city', 'location'] })

  // Only what the trained model can price is offered.
  const supported = useModelInfo().data?.supported ?? {}
  const cities = Object.keys(supported).length ? CITIES.filter((c) => supported[c]?.length) : CITIES
  const types = city && supported[city] ? PROPERTY_TYPES.filter((t) => supported[city].includes(t)) : PROPERTY_TYPES

  const localities = useLocalities(city)
  const names = localities.data?.localities.map((item) => item.name) ?? []
  const chosen = findName(city ?? '', location ?? '', names)
  const parts = localities.data?.localities.find((item) => item.name === chosen)?.sublocations ?? []

  const onSubmit = handleSubmit(({ sublocation, ...values }) => {
    const request = { ...values }
    if (names.length) {
      const name = findName(values.city, values.location, names)
      if (!name) {
        setError('location', {
          message: `This locality is not in our data for ${values.city}. Pick one from the suggestions.`,
        })
        return
      }
      request.location = name
    }
    const part = sublocation && parts.length ? (findName(values.city, sublocation, parts) ?? sublocation) : undefined
    const complete = part ? { ...request, sublocation: part } : request
    prediction.mutate(complete, {
      onSuccess: (result) => navigate('/results', { state: { request: complete, result } }),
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
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </FormField>
        <FormField id="location" label="Locality" error={errors.location?.message}>
          <Input list="locality-options" autoComplete="off" {...field('location')} {...register('location')} />
          <datalist id="locality-options">
            {names.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <p className="text-xs text-muted-foreground">
            {!city
              ? 'Choose a city first to see its localities.'
              : localities.isPending
                ? 'Loading localities'
                : localities.isError
                  ? getApiErrorMessage(localities.error)
                  : 'Start typing and pick a suggestion.'}
          </p>
        </FormField>
        <FormField id="property_type" label="Property type" error={errors.property_type?.message}>
          <select className={selectClass} {...field('property_type')} {...register('property_type')}>
            <option value="">Choose one</option>
            {types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </FormField>
        <FormField id="area_marla" label="Area (marla)" error={errors.area_marla?.message}>
          <Input type="number" step="any" min="0" {...field('area_marla')} {...register('area_marla', number)} />
          <p className="text-xs text-muted-foreground">1 marla is 225 sq ft. 1 kanal is 20 marla.</p>
        </FormField>
        <FormField id="bedrooms" label="Bedrooms" error={errors.bedrooms?.message}>
          <Input type="number" min="0" {...field('bedrooms')} {...register('bedrooms', number)} />
        </FormField>
        <FormField id="bathrooms" label="Bathrooms" error={errors.bathrooms?.message}>
          <Input type="number" min="0" {...field('bathrooms')} {...register('bathrooms', number)} />
        </FormField>

        {parts.length > 0 && (
          <div className="sm:col-span-2">
            <FormField id="sublocation" label="Phase or block (optional)">
              <Input list="sublocation-options" autoComplete="off" id="sublocation" {...register('sublocation')} />
              <datalist id="sublocation-options">
                {parts.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </FormField>
          </div>
        )}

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
