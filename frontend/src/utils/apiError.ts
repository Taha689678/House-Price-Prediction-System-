import { isAxiosError } from 'axios'

export function getApiErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    if (!error.response) return "We can't reach the valuation service right now. Please try again in a moment."
    const { status, data } = error.response
    if (status === 503) return 'Valuations are temporarily unavailable. Please try again later.'
    const detail: unknown = data?.detail
    if (typeof detail === 'string') return detail.replace(/^The model cannot/, "We can't")
    if (status === 422) return 'Please check the details and try again.'
  }
  return 'Something went wrong. Please try again.'
}
