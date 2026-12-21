import { m, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { CAP_MS, MIN_MS, prefersReducedMotion, REDUCED_MS, type SplashStatus } from '@/components/splash'

const MESSAGES: Record<SplashStatus, string> = {
  waiting: 'Checking the valuation service…',
  ready: 'Ready. Opening your valuation desk.',
  unavailable: 'Valuations are unavailable right now. Opening the site anyway.',
}

const EASE = [0.22, 1, 0.36, 1] as const
const LINE = { stroke: 'var(--champagne)', strokeWidth: 1.5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const OUTLINES = [
  'M30 262H490',
  'M78 160L175 96L272 160',
  'M90 262V160H260V262',
  'M284 262V196H318V262',
  'M330 262V60H420V262',
  'M345 60V44H405V60',
  'M160 262V214H190V262',
]

const WINDOWS = [
  ...[0, 1, 2].flatMap((col) => [0, 1, 2, 3, 4, 5].map((row) => ({ x: 342 + col * 26, y: 76 + row * 28, w: 16, h: 20 }))),
  { x: 108, y: 176, w: 30, h: 24 },
  { x: 212, y: 176, w: 30, h: 24 },
  { x: 108, y: 224, w: 34, h: 26 },
  { x: 208, y: 224, w: 34, h: 26 },
  { x: 292, y: 210, w: 18, h: 22 },
]

function Window({ x, y, w, h, order }: { x: number; y: number; w: number; h: number; order: number }) {
  const [lit, setLit] = useState(true)
  const [touched, setTouched] = useState(false)
  return (
    <m.rect
      data-testid="window"
      data-lit={lit}
      x={x}
      y={y}
      width={w}
      height={h}
      rx={1}
      stroke="var(--champagne)"
      strokeOpacity={0.55}
      strokeWidth={1}
      fill="var(--champagne)"
      initial={{ fillOpacity: 0 }}
      animate={{ fillOpacity: lit ? 0.85 : 0 }}
      transition={{ duration: 0.5, delay: touched ? 0 : 1.5 + order * 0.045 }}
      className="cursor-pointer"
      onClick={() => {
        setTouched(true)
        setLit((value) => !value)
      }}
    />
  )
}

interface SplashScreenProps {
  status: SplashStatus
  onDone: () => void
}

/** Plays once per visit while the valuation service is checked. Skippable. */
export function SplashScreen({ status, onDone }: SplashScreenProps) {
  const [reduced] = useState(prefersReducedMotion)
  const [minPassed, setMinPassed] = useState(false)
  const [capPassed, setCapPassed] = useState(false)
  const finished = useRef(false)

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    onDone()
  }, [onDone])

  useEffect(() => {
    const min = setTimeout(() => setMinPassed(true), reduced ? REDUCED_MS : MIN_MS)
    const cap = setTimeout(() => setCapPassed(true), CAP_MS)
    return () => {
      clearTimeout(min)
      clearTimeout(cap)
    }
  }, [reduced])

  useEffect(() => {
    if ((minPassed && status !== 'waiting') || capPassed) finish()
  }, [minPassed, capPassed, status, finish])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finish])

  // The drawing leans gently towards the pointer, and a warm light follows it.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const x = useSpring(useTransform(pointerX, [-1, 1], [-14, 14]), { stiffness: 80, damping: 18 })
  const y = useSpring(useTransform(pointerY, [-1, 1], [-8, 8]), { stiffness: 80, damping: 18 })
  const glow = useRef<HTMLDivElement>(null)

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced) return
    pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1)
    glow.current?.style.setProperty('--x', `${event.clientX}px`)
    glow.current?.style.setProperty('--y', `${event.clientY}px`)
  }

  const draw = (delay: number, duration = 1.1) =>
    reduced
      ? { initial: false as const }
      : { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration, delay, ease: EASE } }

  return (
    <m.div className="fixed inset-0 z-[100] overflow-hidden text-ivory" onPointerMove={onPointerMove} exit={{ transition: { duration: 1 } }}>
      <m.div aria-hidden className="absolute inset-y-0 left-0 w-1/2 bg-charcoal" exit={{ x: '-100%' }} transition={{ duration: 0.9, ease: EASE }} />
      <m.div aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-charcoal" exit={{ x: '100%' }} transition={{ duration: 0.9, ease: EASE }} />

      <m.div className="absolute inset-0 flex flex-col items-center justify-center px-6" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.45 }}>
        <div
          ref={glow}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(circle 320px at var(--x, 50%) var(--y, 45%), rgb(197 167 123 / 0.16), transparent 70%)' }}
        />

        <m.div style={reduced ? undefined : { x, y }} className="relative w-full max-w-xl">
          <svg viewBox="0 0 520 300" aria-hidden className="w-full">
            {OUTLINES.map((d, index) => (
              <m.path key={d} d={d} {...LINE} {...draw(0.15 + index * 0.18)} />
            ))}
            {WINDOWS.map((window, index) => (
              <Window key={index} {...window} order={index} />
            ))}
          </svg>
        </m.div>

        <p aria-label="Qeemat" className="mt-6 font-display text-6xl tracking-tight sm:text-7xl">
          {[...'Qeemat'].map((letter, index) => (
            <m.span
              key={index}
              aria-hidden
              className="inline-block"
              initial={reduced ? false : { y: '60%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.9 + index * 0.07, ease: EASE }}
            >
              {letter}
            </m.span>
          ))}
          <span aria-hidden className="text-champagne">.</span>
        </p>
        <m.p
          className="mt-3 text-ivory/70"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.7 }}
        >
          Property price estimates for Pakistan
        </m.p>

        <div className="mt-10 w-full max-w-xs">
          <div aria-hidden className="h-px w-full bg-ivory/20">
            <m.div
              className="h-full origin-left bg-champagne"
              initial={{ scaleX: reduced ? 1 : 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduced ? 0 : MIN_MS / 1000, ease: 'linear' }}
            />
          </div>
          <p role="status" className="mt-4 text-center text-sm text-ivory/70">
            {MESSAGES[status]}
          </p>
        </div>

        <p aria-hidden className="mt-6 text-xs text-ivory/40">Tap a window to switch its light</p>
        <button
          type="button"
          onClick={finish}
          className="absolute top-5 right-5 cursor-pointer rounded-md border border-ivory/30 px-4 py-2 text-sm font-semibold transition-colors hover:bg-ivory hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
        >
          Skip intro
        </button>
      </m.div>
    </m.div>
  )
}
