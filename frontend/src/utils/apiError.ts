import { isAxiosError } from 'axios'

export function getApiErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    if (!error.response) return 'Cannot reach the API. Start the backend and try again.'
    const detail: unknown = error.response.data?.detail
    if (typeof detail === 'string') return detail
    if (error.response.status === 422) return 'The API rejected some values. Check the form.'
  }
  return 'Something went wrong. Please try again.'
}
