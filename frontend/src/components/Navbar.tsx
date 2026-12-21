import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'
import { loadEstimate } from '@/utils/lastEstimate'

const links = [
  { to: '/', label: 'Home' },
  { to: '/predict', label: 'Valuation' },
  { to: '/analytics', label: 'Markets' },
  { to: '/about', label: 'About' },
]

export function Logo() {
  return (
    <Link to="/" className="font-display text-2xl tracking-tight">
      Qeemat<span className="text-champagne">.</span>
    </Link>
  )
}

export function Navbar() {
  const { pathname } = useLocation()
  // The menu belongs to the page it was opened on, so moving to another page closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === pathname
  const [scrolled, setScrolled] = useState(false)
  const items = loadEstimate() ? [...links, { to: '/results', label: 'Your estimate' }] : links

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Over the photograph at the top of the home page the bar is clear.
  const clear = pathname === '/' && !scrolled && !open

  return (
    <header
      onKeyDown={(event) => event.key === 'Escape' && setOpenedOn(null)}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
        clear ? 'bg-linear-to-b from-black/55 to-transparent text-ivory' : 'bg-ivory text-charcoal shadow-[0_1px_0_var(--border)]',
      )}
    >
      <div className="shell flex h-18 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {items.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                cn(
                  'border-b-2 py-1 text-sm font-semibold transition-colors',
                  isActive ? 'border-champagne' : 'border-transparent opacity-75 hover:opacity-100',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <Button asChild variant={clear ? 'ivory' : 'default'} className="hidden md:inline-flex">
          <Link to="/predict">Value my property</Link>
        </Button>
        <button
          type="button"
          className="-mr-2 p-2 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpenedOn(open ? null : pathname)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="shell border-t pb-5 md:hidden">
          {items.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                cn('flex items-center justify-between border-b py-4 font-display text-2xl', isActive && 'text-[#7d6134]')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
