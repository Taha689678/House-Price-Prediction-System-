import { House } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { ApiStatus } from '@/components/ApiStatus'
import { cn } from '@/utils/cn'

const links = [
  { to: '/', label: 'Home' },
  { to: '/predict', label: 'Predict' },
  { to: '/results', label: 'Results' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/about', label: 'About' },
]

export function Navbar() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-primary">
          <House className="size-5" aria-hidden />
          House Price Prediction
        </Link>
        <nav aria-label="Main" className="order-3 flex w-full flex-wrap gap-1 md:order-none md:w-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <ApiStatus />
      </div>
    </header>
  )
}
