import type { ImgHTMLAttributes } from 'react'
import { PHOTOS, type PhotoName } from '@/content/photos'
import { cn } from '@/utils/cn'

interface PhotoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  name: PhotoName
  sizes: string
  /** Set for the image at the top of a page, which should not wait. */
  eager?: boolean
}

/** A locally stored photograph. A stone surface stays behind it if the file fails to load. */
export function Photo({ name, sizes, eager, className, ...props }: PhotoProps) {
  const { widths, alt } = PHOTOS[name]
  return (
    <img
      src={`/photos/${name}-${widths[0]}.webp`}
      srcSet={widths.map((width) => `/photos/${name}-${width}.webp ${width}w`).join(', ')}
      sizes={sizes}
      alt={alt}
      width={3}
      height={2}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      onError={(event) => (event.currentTarget.style.visibility = 'hidden')}
      className={cn('h-full w-full bg-stone object-cover', className)}
      {...props}
    />
  )
}
