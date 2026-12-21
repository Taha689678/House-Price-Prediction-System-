// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SplashScreen } from '@/components/SplashScreen'
import { CAP_MS, markSplashSeen, MIN_MS, REDUCED_MS, shouldShowSplash } from '@/components/splash'

function reducedMotion(on: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: on && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }))
}

beforeEach(() => {
  vi.useFakeTimers()
  reducedMotion(false)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

describe('SplashScreen', () => {
  it('names the product and says what it is waiting for', () => {
    render(<SplashScreen status="waiting" onDone={() => {}} />)

    expect(screen.getByLabelText('Qeemat')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toMatch(/Checking the valuation service/)
  })

  it('stays until the animation has had time to play, even if the service answers at once', () => {
    const done = vi.fn()
    render(<SplashScreen status="ready" onDone={done} />)

    act(() => void vi.advanceTimersByTime(MIN_MS - 100))
    expect(done).not.toHaveBeenCalled()

    act(() => void vi.advanceTimersByTime(200))
    expect(done).toHaveBeenCalledTimes(1)
  })

  it('keeps waiting while the service has not answered', () => {
    const done = vi.fn()
    render(<SplashScreen status="waiting" onDone={done} />)

    act(() => void vi.advanceTimersByTime(CAP_MS - 100))

    expect(done).not.toHaveBeenCalled()
  })

  it('gives up waiting after a while and opens the site anyway', () => {
    const done = vi.fn()
    render(<SplashScreen status="waiting" onDone={done} />)

    act(() => void vi.advanceTimersByTime(CAP_MS + 100))

    expect(done).toHaveBeenCalledTimes(1)
  })

  it('says so when the service is unavailable, and still opens', () => {
    const done = vi.fn()
    render(<SplashScreen status="unavailable" onDone={done} />)

    expect(screen.getByRole('status').textContent).toMatch(/unavailable/i)
    act(() => void vi.advanceTimersByTime(MIN_MS + 100))
    expect(done).toHaveBeenCalledTimes(1)
  })

  it('can be skipped with the button or the Escape key', () => {
    const done = vi.fn()
    render(<SplashScreen status="waiting" onDone={done} />)

    fireEvent.click(screen.getByRole('button', { name: 'Skip intro' }))
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(done).toHaveBeenCalled()
  })

  it('finishes only once', () => {
    const done = vi.fn()
    render(<SplashScreen status="ready" onDone={done} />)

    fireEvent.click(screen.getByRole('button', { name: 'Skip intro' }))
    act(() => void vi.advanceTimersByTime(CAP_MS * 2))

    expect(done).toHaveBeenCalledTimes(1)
  })

  it('is much shorter when the visitor prefers reduced motion', () => {
    reducedMotion(true)
    const done = vi.fn()
    render(<SplashScreen status="ready" onDone={done} />)

    act(() => void vi.advanceTimersByTime(REDUCED_MS + 50))

    expect(done).toHaveBeenCalledTimes(1)
  })

  it('lets a visitor light a window', () => {
    render(<SplashScreen status="waiting" onDone={() => {}} />)
    const window = screen.getAllByTestId('window')[0]

    fireEvent.click(window)

    expect(window.getAttribute('data-lit')).toBe('false')
    fireEvent.click(window)
    expect(window.getAttribute('data-lit')).toBe('true')
  })
})

describe('showing it once per visit', () => {
  it('shows on the first visit and not again in the same browser session', () => {
    expect(shouldShowSplash()).toBe(true)

    markSplashSeen()

    expect(shouldShowSplash()).toBe(false)
  })
})
