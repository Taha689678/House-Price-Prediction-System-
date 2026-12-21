// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PredictionForm } from '@/components/PredictionForm'
import { getLocalities, getModelInfo, predictPrice } from '@/services/predictionService'
import { localities, modelInfo, prediction } from '@/test/fixtures'

vi.mock('@/services/predictionService')

function ResultProbe() {
  return <p>results for {(useLocation().state as { request: { location: string } }).request.location}</p>
}

function renderForm() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<PredictionForm />} />
          <Route path="/results" element={<ResultProbe />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

async function chooseLahore() {
  await screen.findByRole('option', { name: 'Lahore' })
  change('City', 'Lahore')
  await waitFor(() => expect(document.querySelectorAll('#locality-options option').length).toBe(2))
}

function fillRest() {
  change('Property type', 'House')
  change('Area (marla)', '10')
  change('Bedrooms', '4')
  change('Bathrooms', '4')
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Get estimate' }))

beforeEach(() => {
  vi.mocked(getModelInfo).mockResolvedValue(modelInfo)
  vi.mocked(getLocalities).mockResolvedValue(localities)
  vi.mocked(predictPrice).mockResolvedValue(prediction)
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('PredictionForm', () => {
  it('offers only the cities and types the model supports', async () => {
    renderForm()
    // Every city is listed until the model's coverage arrives.
    await waitFor(() => expect(screen.queryByRole('option', { name: 'Faisalabad' })).toBeNull())

    change('City', 'Karachi')
    expect(screen.queryByRole('option', { name: 'Flat' })).toBeNull()
  })

  it('suggests the localities of the chosen city', async () => {
    renderForm()
    await chooseLahore()

    const values = [...document.querySelectorAll('#locality-options option')].map((o) => o.getAttribute('value'))
    expect(values).toEqual(['DHA Defence', 'Johar Town'])
    expect(getLocalities).toHaveBeenCalledWith('Lahore')
  })

  it('sends the stored spelling of a typed locality', async () => {
    renderForm()
    await chooseLahore()
    change('Locality', '  dha   defence')
    fillRest()
    submit()

    expect(await screen.findByText('results for DHA Defence')).toBeTruthy()
    expect(vi.mocked(predictPrice).mock.calls[0][0]).toMatchObject({ location: 'DHA Defence' })
  })

  it('stops an unknown locality before calling the API', async () => {
    renderForm()
    await chooseLahore()
    change('Locality', 'Nowhere Town')
    fillRest()
    submit()

    expect(await screen.findByText(/not in our data for Lahore/)).toBeTruthy()
    expect(predictPrice).not.toHaveBeenCalled()
  })

  it('steps rooms up and down with buttons', () => {
    renderForm()
    change('Bedrooms', '3')
    fireEvent.click(screen.getByRole('button', { name: 'One more bedroom' }))
    expect((screen.getByLabelText('Bedrooms') as HTMLInputElement).value).toBe('4')
  })

  it('shows validation messages for empty fields', async () => {
    renderForm()
    submit()

    expect(await screen.findByText('Choose a city')).toBeTruthy()
    expect(screen.getByText('Enter the area')).toBeTruthy()
    expect(predictPrice).not.toHaveBeenCalled()
  })

  it('shows a loading state, then the API error', async () => {
    let fail: (error: Error) => void = () => {}
    vi.mocked(predictPrice).mockReturnValue(new Promise((_, reject) => (fail = reject)))
    renderForm()
    await chooseLahore()
    change('Locality', 'Johar Town')
    fillRest()
    submit()

    await waitFor(() => expect(screen.getByRole('button', { name: 'Get estimate' }).hasAttribute('disabled')).toBe(true))
    fail(new Error('down'))
    expect((await screen.findByRole('alert')).textContent).toContain('Something went wrong')
  })
})
