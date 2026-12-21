import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/** Counts up to a figure. The text is the final figure from the first render, for readers and tests. */
export function CountUp({ value, format }: { value: number; format: (value: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node || reduced || typeof window.matchMedia !== 'function') return
    const controls = animate(value * 0.6, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (current) => (node.textContent = format(Math.round(current))),
    })
    return () => {
      controls.stop()
      node.textContent = format(value)
    }
  }, [value, format, reduced])

  return <span ref={ref}>{format(value)}</span>
}
