import { useMutation, useQuery } from '@tanstack/react-query'
import { getHealth, getLocalities, getModelInfo, predictPrice } from '@/services/predictionService'

export function useHealth() {
  return useQuery({ queryKey: ['health'], queryFn: getHealth, refetchInterval: 15_000, retry: 1 })
}

export function useModelInfo() {
  return useQuery({ queryKey: ['model-info'], queryFn: getModelInfo, retry: 1 })
}

export function usePrediction() {
  return useMutation({ mutationFn: predictPrice })
}

export function useLocalities(city: string | undefined) {
  return useQuery({
    queryKey: ['localities', city],
    queryFn: () => getLocalities(city ?? ''),
    enabled: Boolean(city),
    retry: 1,
  })
}
