import { z } from 'zod'
import { CITIES, MAX_AREA_MARLA, MAX_ROOMS, MIN_AREA_MARLA, PROPERTY_TYPES } from '@/types/options'

const count = (label: string) =>
  z
    .number(`Enter the number of ${label}`)
    .int('Use a whole number')
    .min(1, 'At least 1')
    .max(MAX_ROOMS, `At most ${MAX_ROOMS}`)

export const predictionSchema = z.object({
  city: z.enum(CITIES, 'Choose a city'),
  location: z.string().trim().min(2, 'Enter the locality'),
  sublocation: z.string().trim().optional(),
  property_type: z.enum(PROPERTY_TYPES, 'Choose a property type'),
  area_marla: z
    .number('Enter the area')
    .min(MIN_AREA_MARLA, `At least ${MIN_AREA_MARLA} marla`)
    .max(MAX_AREA_MARLA, `At most ${MAX_AREA_MARLA} marla`),
  bedrooms: count('bedrooms'),
  bathrooms: count('bathrooms'),
})

export type PredictionFormValues = z.infer<typeof predictionSchema>
