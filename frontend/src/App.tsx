import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RootLayout } from '@/layouts/RootLayout'
import { AboutPage } from '@/pages/AboutPage'
import { HomePage } from '@/pages/HomePage'
import { PredictionPage } from '@/pages/PredictionPage'
import { ResultsPage } from '@/pages/ResultsPage'

// Loaded on demand because the charting library is large.
const AnalyticsPage = lazy(() =>
  import('@/pages/AnalyticsPage').then((module) => ({ default: module.AnalyticsPage })),
)

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="predict" element={<PredictionPage />} />
          <Route path="results" element={<ResultsPage />} />
          <Route
            path="analytics"
            element={
              <Suspense fallback={<p>Loading</p>}>
                <AnalyticsPage />
              </Suspense>
            }
          />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
