// @vitest-environment jsdom
// The numbers below are test inputs standing in for API responses.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultsPage } from '@/pages/ResultsPage'
import { getModelInfo } from '@/services/predictionService'
import { modelInfo, prediction } from '@/test/fixtures'
import { JARGON } from '@/test/noJargon'
import { saveEstimate } from '@/utils/lastEstimate'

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
  sessionStorage.clear()
  vi.resetAllMocks()
})

describe('ResultsPage', () => {
  it('shows the price returned by the API, in full and in crore', () => {
    renderPage()

    expect(screen.getByText('PKR 12,345,678')).toBeTruthy()
    expect(screen.getByText('1.23 crore')).toBeTruthy()
  })

  it('shows every submitted detail', () => {
    renderPage()

    expect(valueOf('City')).toBe('Karachi')
    expect(valueOf('Locality')).toBe('Test Block 7')
    expect(valueOf('Property type')).toBe('Upper Portion')
    expect(valueOf('Area')).toBe('7.5 marla')
    expect(valueOf('Bedrooms')).toBe('3')
    expect(valueOf('Bathrooms')).toBe('2')
  })

  it('shows the range, the warnings with readable dates, and that it is an estimate', () => {
    renderPage()

    expect(screen.getByText(/1\.00 crore to 1\.50 crore/)).toBeTruthy()
    expect(screen.getByText(/listed up to 27 November 2026/)).toBeTruthy()
    expect(screen.getByText(/not a guaranteed market price/)).toBeTruthy()
  })

  it('explains accuracy in plain words, without technical terms', () => {
    renderPage()

    expect(screen.getByText(/half of our Karachi estimates were within 17%/)).toBeTruthy()
    expect(document.body.textContent).not.toMatch(JARGON)
  })

  it('says what the estimate rests on and which version made it', () => {
    renderPage()

    const note = screen.getByTestId('basis').textContent
    expect(note).toContain(`${prediction.locality_listings.toLocaleString('en-PK')} adverts from ${prediction.location}`)
    expect(note).toContain(`Estimate version ${prediction.model_version}`)
  })

  it('compares with the typical asking price in the city', async () => {
    renderPage()

    expect(await screen.findByText('3.50 crore')).toBeTruthy()
  })

  it('offers another estimate', () => {
    renderPage()

    const link = screen.getByRole('link', { name: 'Value another property' })
    expect(link.getAttribute('href')).toBe('/predict')
  })

  it('keeps the price visible when market figures fail to load', () => {
    vi.mocked(getModelInfo).mockRejectedValue(new Error('down'))
    renderPage()

    expect(screen.getByText('PKR 12,345,678')).toBeTruthy()
  })

  it('brings back the last estimate after navigating away', () => {
    saveEstimate(state)
    renderPage(null)

    expect(screen.getByText('PKR 12,345,678')).toBeTruthy()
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
