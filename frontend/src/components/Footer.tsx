import { Link } from 'react-router-dom'
import { Logo } from '@/components/Navbar'

export function Footer() {
  return (
    <footer className="bg-charcoal text-ivory">
      <div className="shell flex flex-col gap-10 py-14 md:flex-row md:items-end md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm leading-relaxed text-ivory/70">
            Property price estimates for Pakistan. An academic project: estimates are not professional valuations.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-ivory/80">
          <Link to="/predict" className="hover:text-champagne">Valuation</Link>
          <Link to="/analytics" className="hover:text-champagne">Markets</Link>
          <Link to="/about" className="hover:text-champagne">About and photo credits</Link>
        </nav>
      </div>
    </footer>
  )
}
