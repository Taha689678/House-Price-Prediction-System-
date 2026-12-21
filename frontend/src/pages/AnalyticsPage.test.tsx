// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RootLayout } from '@/layouts/RootLayout'
import { markSplashSeen } from '@/components/splash'
import { AboutPage } from '@/pages/AboutPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { HomePage } from '@/pages/HomePage'
import { getHealth, getLocalities, getModelInfo } from '@/services/predictionService'
import { localities, modelInfo } from '@/test/fixtures'
import { JARGON } from '@/test/noJargon'

vi.mock('@/services/predictionService')

// Charts need layout measurements that jsdom does not provide.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
// Newer browsers return a promise from scrollTo.
vi.stubGlobal('scrollTo', () => Promise.resolve())

function renderPage(page: React.ReactNode) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>{page}</MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  markSplashSeen()
  vi.mocked(getModelInfo).mockResolvedValue(modelInfo)
  vi.mocked(getLocalities).mockResolvedValue(localities)
  vi.mocked(getHealth).mockResolvedValue({ status: 'ok', service: 'test', model_available: true })
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('pages a visitor reads', () => {
  it('shows market figures and the busiest localities without technical terms', async () => {
    renderPage(<AnalyticsPage />)

    expect(await screen.findByText('1,000')).toBeTruthy()
    expect(await screen.findByText('DHA Defence')).toBeTruthy()
    expect(document.body.textContent).not.toMatch(JARGON)
  })

  it('changes the localities when another city is chosen', async () => {
    renderPage(<AnalyticsPage />)

    fireEvent.click(await screen.findByRole('button', { name: 'Karachi' }))
    await screen.findByText('DHA Defence')
    expect(getLocalities).toHaveBeenLastCalledWith('Karachi')
  })

  it('says so when market figures are not available', async () => {
    vi.mocked(getModelInfo).mockResolvedValue({ ...modelInfo, available: false, data: {} })
    renderPage(<AnalyticsPage />)

    expect(await screen.findByText(/Market figures are not available/)).toBeTruthy()
  })

  it('takes dates and listing counts on the home page from the service', async () => {
    renderPage(<HomePage />)

    expect(await screen.findByText('1,000')).toBeTruthy()
    expect(screen.getByText(/27 November 2026/)).toBeTruthy()
    expect(document.body.textContent).not.toMatch(JARGON)
  })

  it('explains accuracy on the about page in plain words', async () => {
    renderPage(<AboutPage />)

    expect(await screen.findByText('11%')).toBeTruthy()
    expect(document.body.textContent).not.toMatch(JARGON)
  })

  it('shows no technical status, and opens the menu on small screens', async () => {
    renderPage(<RootLayout />)
    const menu = screen.getByRole('button', { name: 'Open menu' })

    fireEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')
    expect(document.body.textContent).not.toMatch(JARGON)
  })

  it('warns when valuations are unreachable', async () => {
    vi.mocked(getHealth).mockRejectedValue(new Error('down'))
    renderPage(<RootLayout />)

    expect(await screen.findByText(/temporarily unavailable/, {}, { timeout: 4000 })).toBeTruthy()
  })
})
