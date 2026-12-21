import type { ResultState } from '@/types/results'

const KEY = 'last-estimate'

/** The latest estimate is kept for this browser tab only, so leaving the page does not lose it. */
export function saveEstimate(state: ResultState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage can be blocked; the result page still receives the estimate directly.
  }
}

export function loadEstimate(): ResultState | null {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<ResultState> | null
    return stored?.request && stored.result?.warnings ? (stored as ResultState) : null
  } catch {
    return null
  }
}
