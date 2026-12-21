import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { MaquetteSpec } from '@/components/maquette/scene'

type Scene = ReturnType<typeof import('@/components/maquette/scene').createMaquette>

const canRender = () => typeof WebGLRenderingContext !== 'undefined' && typeof IntersectionObserver !== 'undefined'

interface MaquetteProps extends MaquetteSpec {
  label: string
  /** Shown where 3D is not possible. */
  fallback: ReactNode
  className?: string
}

/** Downloads the 3D code only once the model is about to come into view. */
export function Maquette({ marla, floors, kind, label, fallback, className }: MaquetteProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<Scene>(null)
  const spec = useRef<MaquetteSpec>({ marla, floors, kind })
  const [failed, setFailed] = useState(() => !canRender())

  useEffect(() => {
    spec.current = { marla, floors, kind }
    scene.current?.update(spec.current)
  }, [marla, floors, kind])

  useEffect(() => {
    const node = canvas.current
    if (!node || failed) return
    let gone = false
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('@/components/maquette/scene')
          .then(({ createMaquette }) => {
            if (gone) return
            const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            scene.current = createMaquette(node, !still)
            scene.current.update(spec.current)
          })
          .catch(() => !gone && setFailed(true))
      },
      { rootMargin: '200px' },
    )
    near.observe(node)
    return () => {
      gone = true
      near.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [failed])

  if (failed) return <>{fallback}</>
  return <canvas ref={canvas} role="img" aria-label={label} className={className} />
}
