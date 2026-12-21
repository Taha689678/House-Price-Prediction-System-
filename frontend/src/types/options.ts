/** Mirrors backend/ml/features.py and the limits in backend/ml/clean.py. */
export const CITIES = ['Faisalabad', 'Islamabad', 'Karachi', 'Lahore', 'Rawalpindi'] as const

export const PROPERTY_TYPES = [
  'House',
  'Flat',
  'Upper Portion',
  'Lower Portion',
  'Farm House',
  'Penthouse',
  'Room',
] as const

export const MIN_AREA_MARLA = 1
export const MAX_AREA_MARLA = 400
export const MAX_ROOMS = 12
