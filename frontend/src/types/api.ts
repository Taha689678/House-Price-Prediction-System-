/** Mirrors backend/app/schemas. */
export interface HealthResponse {
  status: string
  service: string
}

export interface PredictionRequest {
  city: string
  location: string
  property_type: string
  area_marla: number
  bedrooms: number
  bathrooms: number
}

export interface PredictionResponse {
  predicted_price: number
  currency: string
  model_name: string
}

export interface ModelInfoResponse {
  available: boolean
  message: string
  model_name: string | null
  trained_at: string | null
  features: string[]
  metrics: Record<string, number>
  typical_percent_error: number | null
}
