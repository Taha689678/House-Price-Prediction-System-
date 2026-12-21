// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AboutPage } from '@/pages/AboutPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { HomePage } from '@/pages/HomePage'
import { getModelInfo } from '@/services/predictionService'
import { modelInfo } from '@/test/fixtures'

vi.mock('@/services/predictionService')

// Charts need layout measurements that jsdom does not provide.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

function renderPage(page: React.ReactNode) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>{page}</MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.mocked(getModelInfo).mockResolvedValue(modelInfo)
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('pages that show data from the API', () => {
  it('lists dataset figures, model comparison and city scores', async () => {
    renderPage(<AnalyticsPage />)

    expect(await screen.findByText('1,000')).toBeTruthy()
    expect(screen.getByText('PKR 30,000,000')).toBeTruthy()
    const comparison = screen.getByRole('table', { name: 'Model comparison' })
    expect(within(comparison).getByText('Linear Regression')).toBeTruthy()
    const cities = screen.getByRole('table', { name: 'Accuracy by city' })
    expect(within(cities).getByText('11.1%')).toBeTruthy()
    expect(screen.getByRole('table', { name: 'Harder tests' })).toBeTruthy()
  })

  it('shows the API message when there is no model', async () => {
    vi.mocked(getModelInfo).mockResolvedValue({
      ...modelInfo, available: false, message: 'No trained model is available.', metrics: {},
    })
    renderPage(<AnalyticsPage />)

    expect(await screen.findByText('No trained model is available.')).toBeTruthy()
  })

  it('takes dates and row counts on the home page from the API', async () => {
    renderPage(<HomePage />)

    expect(await screen.findByText(/1,000 listings/)).toBeTruthy()
    expect(screen.getByText(/27 November 2026/)).toBeTruthy()
  })

  it('describes the current data on the about page', async () => {
    renderPage(<AboutPage />)

    expect(await screen.findByText(/1,000 listings/)).toBeTruthy()
  })
})
