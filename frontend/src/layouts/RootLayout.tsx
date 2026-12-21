import { m } from 'framer-motion'
import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from '@/components/Footer'
import { Navbar } from '@/components/Navbar'
import { PageSkeleton } from '@/components/PageSkeleton'
import { useHealth } from '@/hooks/useApi'

export function RootLayout() {
  const { pathname } = useLocation()
  const health = useHealth()
  const unavailable = health.isError || health.data?.model_available === false

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only z-50 bg-charcoal p-3 text-ivory focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <Navbar />
      {unavailable && (
        <p role="status" className="fixed inset-x-0 bottom-0 z-50 bg-destructive px-5 py-3 text-center text-sm text-white">
          Valuations are temporarily unavailable. Please try again shortly.
        </p>
      )}
      <m.main
        key={pathname}
        id="content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="flex-1"
      >
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </m.main>
      <Footer />
    </div>
  )
}
