import { motion } from 'framer-motion'

const MARLA_PER_KANAL = 20
const SIDE = 240

/** Draws a plot whose area is proportional to the marla entered, inside a one-kanal boundary. */
export function PlotPlan({ marla }: { marla: number }) {
  const valid = Number.isFinite(marla) && marla > 0
  const size = valid ? SIDE * Math.sqrt(Math.min(marla / MARLA_PER_KANAL, 1)) : 0
  const larger =
    marla > MARLA_PER_KANAL ? `, ${(marla / MARLA_PER_KANAL).toFixed(1)} kanal (larger than this outline)` : ''

  return (
    <figure>
      <svg
        viewBox="-8 -8 256 256"
        className="w-full max-w-sm"
        role="img"
        aria-label={valid ? `Plot of ${marla} marla compared with one kanal` : 'Empty one-kanal plot'}
      >
        <defs>
          <pattern id="survey-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="var(--border)" />
          </pattern>
        </defs>
        <rect width={SIDE} height={SIDE} fill="url(#survey-grid)" stroke="var(--input)" strokeDasharray="6 4" />
        <motion.rect
          x={0}
          initial={false}
          animate={{ y: SIDE - size, width: size, height: size }}
          transition={{ type: 'spring', stiffness: 160, damping: 22 }}
          fill="var(--primary)"
          fillOpacity={0.14}
          stroke="var(--primary)"
          strokeWidth={3}
        />
      </svg>
      <figcaption className="mt-2 text-sm text-muted-foreground">
        {valid ? `${marla} marla${larger}. ` : 'Enter an area to draw the plot. '}
        Dashed outline is 1 kanal (20 marla).
      </figcaption>
    </figure>
  )
}
