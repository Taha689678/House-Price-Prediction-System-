import type { PredictionRequest, PredictionResponse } from '@/types/api'

/** What the prediction form hands to the results page. */
export interface ResultState {
  request: PredictionRequest
  result: PredictionResponse
}
