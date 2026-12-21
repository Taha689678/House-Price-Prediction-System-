import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, Minus, Plus, TriangleAlert } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { FormField } from '@/components/FormField'
import { PlotPlan } from '@/components/PlotPlan'
import { Maquette } from '@/components/maquette/Maquette'
import { predictionSchema, type PredictionFormValues } from '@/components/predictionSchema'
import { Button } from '@/components/ui/button'
import { useLocalities, useModelInfo, usePrediction } from '@/hooks/useApi'
import { CITIES, MAX_ROOMS, PROPERTY_TYPES } from '@/types/options'
import { getApiErrorMessage } from '@/utils/apiError'
import { saveEstimate } from '@/utils/lastEstimate'
import { findName } from '@/utils/localities'

const COMMON_SIZES = [
  { marla: 3, label: '3 marla' },
  { marla: 5, label: '5 marla' },
  { marla: 10, label: '10 marla' },
  { marla: 20, label: '1 kanal' },
]

export function PredictionForm() {
  const navigate = useNavigate()
  const prediction = usePrediction()
  const {
    register,
    handleSubmit,
    control,
    setError,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<PredictionFormValues>({
    resolver: zodResolver(predictionSchema),
    defaultValues: { location: '', sublocation: '' },
  })
  const [area, city, location, type, bedrooms] = useWatch({
    control,
    name: ['area_marla', 'city', 'location', 'property_type', 'bedrooms'],
  })

  // Only property we can price is offered.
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
      onSuccess: (result) => {
        saveEstimate({ request: complete, result })
        navigate('/results', { state: { request: complete, result } })
      },
    })
  })

  const field = (name: keyof PredictionFormValues) => ({
    id: name,
    className: 'field-control',
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  const number = { valueAsNumber: true } as const

  const step = (name: 'bedrooms' | 'bathrooms', by: number) => {
    const current = getValues(name)
    const next = Math.min(Math.max((Number.isFinite(current) ? current : 0) + by, 1), MAX_ROOMS)
    setValue(name, next, { shouldDirty: true, shouldValidate: Boolean(errors[name]) })
  }

  const stepper = (name: 'bedrooms' | 'bathrooms', label: string, one: string) => (
    <FormField id={name} label={label} error={errors[name]?.message}>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="icon" aria-label={`One ${one} fewer`} onClick={() => step(name, -1)}>
          <Minus aria-hidden />
        </Button>
        <input type="number" min="1" inputMode="numeric" {...field(name)} className="field-control text-center" {...register(name, number)} />
        <Button type="button" variant="outline" size="icon" aria-label={`One more ${one}`} onClick={() => step(name, 1)}>
          <Plus aria-hidden />
        </Button>
      </div>
    </FormField>
  )

  const isFlat = type === 'Flat' || type === 'Penthouse'
  const floors = Number.isFinite(bedrooms) ? (bedrooms <= 2 ? 1 : bedrooms <= 6 ? 2 : 3) : 2
  const marla = Number.isFinite(area) && area > 0 ? area : 10

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <form onSubmit={onSubmit} noValidate className="space-y-10">
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-5 font-display text-2xl">Where is it?</legend>
          <FormField id="city" label="City" error={errors.city?.message}>
            <select {...field('city')} {...register('city')}>
              <option value="">Choose a city</option>
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </FormField>
          <FormField id="location" label="Locality" error={errors.location?.message}>
            <input list="locality-options" autoComplete="off" placeholder="e.g. a society or sector" {...field('location')} {...register('location')} />
            <datalist id="locality-options">
              {names.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <p className="text-sm text-muted-foreground">
              {!city
                ? 'Choose a city first.'
                : localities.isFetching
                  ? 'Loading localities…'
                  : localities.isError
                    ? getApiErrorMessage(localities.error)
                    : 'Start typing and pick a suggestion.'}
            </p>
          </FormField>
          {parts.length > 0 && (
            <div className="sm:col-span-2">
              <FormField id="sublocation" label="Phase or block (optional)">
                <input list="sublocation-options" autoComplete="off" id="sublocation" className="field-control" {...register('sublocation')} />
                <datalist id="sublocation-options">
                  {parts.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </FormField>
            </div>
          )}
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-5 font-display text-2xl">What is it?</legend>
          <FormField id="property_type" label="Property type" error={errors.property_type?.message}>
            <select {...field('property_type')} {...register('property_type')}>
              <option value="">Choose a type</option>
              {types.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </FormField>
          <FormField id="area_marla" label="Area (marla)" error={errors.area_marla?.message}>
            <input type="number" step="any" min="0" inputMode="decimal" {...field('area_marla')} {...register('area_marla', number)} />
            <div className="flex flex-wrap gap-1.5">
              {COMMON_SIZES.map((size) => (
                <button
                  key={size.marla}
                  type="button"
                  aria-pressed={area === size.marla}
                  onClick={() => setValue('area_marla', size.marla, { shouldValidate: Boolean(errors.area_marla) })}
                  className="cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors hover:border-charcoal aria-pressed:border-charcoal aria-pressed:bg-charcoal aria-pressed:text-ivory"
                >
                  {size.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">1 marla is 225 sq ft. 1 kanal is 20 marla.</p>
          </FormField>
          {stepper('bedrooms', 'Bedrooms', 'bedroom')}
          {stepper('bathrooms', 'Bathrooms', 'bathroom')}
        </fieldset>

        <div className="space-y-4">
          {prediction.isError && (
            <div role="alert" className="flex gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
              <TriangleAlert className="size-5 shrink-0 text-destructive" aria-hidden />
              <p>{getApiErrorMessage(prediction.error)}</p>
            </div>
          )}
          <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-56" disabled={prediction.isPending}>
            {prediction.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            Get estimate
          </Button>
        </div>
      </form>

      <aside aria-label="Preview" className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-xl bg-linear-to-b from-stone to-[#d6d1c3]">
          <Maquette
            marla={marla}
            floors={floors}
            kind={isFlat ? 'flat' : 'house'}
            label="3D illustration that changes with the property type and size"
            className="block h-64 w-full touch-pan-y sm:h-96"
            fallback={
              <div className="flex justify-center p-8">
                <PlotPlan marla={area} />
              </div>
            }
          />
          <dl className="grid grid-cols-3 gap-px border-t border-charcoal/15 text-sm">
            {[
              ['City', city || '—'],
              ['Size', Number.isFinite(area) && area > 0 ? `${area} marla` : '—'],
              ['Type', type || '—'],
            ].map(([label, value]) => (
              <div key={label} className="px-4 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="truncate font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">An illustration to picture the size, not your actual property.</p>
      </aside>
    </div>
  )
}
