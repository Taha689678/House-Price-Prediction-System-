/** Mirrors backend/app/schemas. */
export interface HealthResponse {
  status: string
  service: string
  model_available: boolean
}

export interface PredictionRequest {
  city: string
  location: string
  sublocation?: string
  property_type: string
  area_marla: number
  bedrooms: number
  bathrooms: number
}

export interface PredictionResponse {
  predicted_price: number
  price_low: number
  price_high: number
  currency: string
  model_name: string
  model_version: string
  city: string
  location: string
  sublocation: string | null
  locality_listings: number
  typical_percent_error: number | null
  data_first_date: string
  data_last_date: string
  warnings: string[]
}

export interface LocalitiesResponse {
  city: string
  property_types: string[]
  localities: { name: string; listings: number; sublocations: string[] }[]
}

type Scores = Record<string, number>

export interface ModelInfoResponse {
  available: boolean
  message: string
  model_name: string | null
  model_version: string | null
  trained_at: string | null
  selection_rule: string | null
  train_rows: number | null
  test_rows: number | null
  metrics: Scores
  baseline_metrics: Scores
  comparison: { model: string; target: string; mae: number; rmse: number; r2: number }[]
  feature_importance: Scores
  evaluation: {
    by_city?: Record<string, Scores>
    random_split?: Scores
    chronological?: Scores
    unseen_locality?: Scores
    range?: { low_factor: number; high_factor: number; test_coverage_percent: number }
  }
  experiments: Record<string, unknown>
  data: {
    rows?: number
    first_date?: string
    last_date?: string
    localities?: number
    cities?: Record<string, number>
    property_types?: Record<string, number>
    price?: { min: number; median: number; mean: number; max: number }
    median_price_by_city?: Record<string, number>
  }
  coverage: Record<string, Record<string, number>>
  supported: Record<string, string[]>
}
