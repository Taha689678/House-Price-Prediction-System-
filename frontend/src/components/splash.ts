/** Shortest time on screen, so the drawing can finish. */
export const MIN_MS = 2800
/** With reduced motion there is nothing to wait for. */
export const REDUCED_MS = 450
/** Longest wait for the valuation service before opening the site anyway. */
export const CAP_MS = 6000

const SEEN_KEY = 'qeemat-intro-seen'

export const shouldShowSplash = () => {
  try {
    return !sessionStorage.getItem(SEEN_KEY)
  } catch {
    return false
  }
}

export const markSplashSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* private mode: the intro may show again, which is harmless */
  }
}

export type SplashStatus = 'waiting' | 'ready' | 'unavailable'

export const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
