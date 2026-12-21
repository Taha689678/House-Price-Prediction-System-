import { apiClient } from '@/services/apiClient'
import type {
  HealthResponse,
  LocalitiesResponse,
  ModelInfoResponse,
  PredictionRequest,
  PredictionResponse,
} from '@/types/api'

export async function getHealth() {
  const { data } = await apiClient.get<HealthResponse>('/health')
  return data
}

export async function getModelInfo() {
  const { data } = await apiClient.get<ModelInfoResponse>('/model-info')
  return data
}

export async function predictPrice(request: PredictionRequest) {
  const { data } = await apiClient.post<PredictionResponse>('/predict', request)
  return data
}

export async function getLocalities(city: string) {
  const { data } = await apiClient.get<LocalitiesResponse>('/localities', { params: { city } })
  return data
}
