// @vitest-environment jsdom
// The numbers below are test inputs standing in for API responses.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultsPage } from '@/pages/ResultsPage'
import { getModelInfo } from '@/services/predictionService'
import { modelInfo, prediction } from '@/test/fixtures'

vi.mock('@/services/predictionService')

const state = {
  request: {
    city: 'Karachi',
    location: 'Test Block 7',
    property_type: 'Upper Portion',
    area_marla: 7.5,
    bedrooms: 3,
    bathrooms: 2,
  },
  result: prediction,
}

function renderPage(routerState: unknown = state) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[{ pathname: '/results', state: routerState }]}>
        <ResultsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

/** The value shown next to a label in a description list. */
function valueOf(label: string) {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent
}

beforeEach(() => {
  vi.mocked(getModelInfo).mockResolvedValue(modelInfo)
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('ResultsPage', () => {
  it('shows the price returned by the API, in full and in crore', () => {
    renderPage()

    expect(screen.getByText('PKR 12,345,678')).toBeTruthy()
    expect(screen.getByText('1.23 crore')).toBeTruthy()
  })

  it('shows every submitted detail and the model name', () => {
    renderPage()

    expect(valueOf('City')).toBe('Karachi')
    expect(valueOf('Locality')).toBe('Test Block 7')
    expect(valueOf('Property type')).toBe('Upper Portion')
    expect(valueOf('Area')).toBe('7.5 marla')
    expect(valueOf('Bedrooms')).toBe('3')
    expect(valueOf('Bathrooms')).toBe('2')
    expect(screen.getByText(/Hist Gradient Boosting/)).toBeTruthy()
  })

  it('shows the range, model version, data dates and warnings', () => {
    renderPage()

    expect(screen.getByText(/1\.00 crore to 1\.50 crore/)).toBeTruthy()
    expect(screen.getByText(/version 9\.9\.9/)).toBeTruthy()
    expect(screen.getByText(/1 September 2026 to 27 November 2026/)).toBeTruthy()
    expect(screen.getByText(/not on completed sales/)).toBeTruthy()
  })

  it('offers another prediction', () => {
    renderPage()

    const link = screen.getByRole('link', { name: 'Make another prediction' })
    expect(link.getAttribute('href')).toBe('/predict')
  })

  it('shows a loading state while metrics are on the way', () => {
    vi.mocked(getModelInfo).mockReturnValue(new Promise(() => {}))
    renderPage()

    expect(screen.getByRole('status').textContent).toContain('Loading model performance')
  })

  it('shows the metrics the API reports', async () => {
    renderPage()
    await screen.findByText('R²', { selector: 'dt' })

    expect(valueOf('R²')).toBe('0.512')
    expect(valueOf('Mean absolute error (MAE)')).toBe('PKR 1,500,000')
    expect(valueOf('Root mean squared error (RMSE)')).toBe('PKR 6,300,000')
    expect(valueOf('Mean squared error (MSE)')).toBe('4.00 × 10¹³')
    expect(valueOf('Typical error')).toBe('33%')
    expect(valueOf('Within 20%')).toBe('41%')
  })

  it('keeps the price visible when metrics fail, and can retry', async () => {
    vi.mocked(getModelInfo).mockRejectedValue(new Error('down'))
    renderPage()

    const alert = await screen.findByRole('alert', {}, { timeout: 4000 })
    expect(screen.getByText('PKR 12,345,678')).toBeTruthy()

    vi.mocked(getModelInfo).mockResolvedValue(modelInfo)
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('R²', { selector: 'dt' })).toBeTruthy()
  })

  it('says so when the API has no trained model', async () => {
    vi.mocked(getModelInfo).mockResolvedValue({
      ...modelInfo,
      available: false,
      message: 'No trained model is available.',
      metrics: {},
    })
    renderPage()

    expect(await screen.findByText('No trained model is available.')).toBeTruthy()
  })

  it.each([
    ['there is no prediction', null],
    ['the saved state is incomplete', { result: state.result }],
  ])('shows an empty state when %s', (_, routerState) => {
    renderPage(routerState)

    expect(screen.getByText('No estimate yet')).toBeTruthy()
    expect(screen.queryByText(/PKR/)).toBeNull()
  })
})
