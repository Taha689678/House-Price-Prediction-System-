import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'

export function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <Outlet />
      </main>
      <footer className="border-t px-5 py-4 text-center text-sm text-muted-foreground">
        Academic data science project. Estimates are not professional valuations.
      </footer>
    </div>
  )
}
