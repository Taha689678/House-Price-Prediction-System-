/** Unsplash photographs (Unsplash License), stored in public/photos. Illustrative only. */
export const PHOTOS = {
  'villa-night': { widths: [800, 1400, 2200], by: 'Igor Savelev', alt: 'A lit modern stone house with a pool at night' },
  courtyard: { widths: [700, 1300], by: 'Alvaro Riestra', alt: 'A courtyard home opening onto a swimming pool' },
  street: { widths: [700, 1300], by: 'Valentin Lacoste', alt: 'White modern houses with cypress trees on a quiet street' },
  apartments: { widths: [700, 1300], by: 'Tobias (@tobiasw)', alt: 'A modern apartment building against an evening sky' },
  islamabad: { widths: [700, 1300], by: 'FayAz MirZa', alt: 'Islamabad seen between green hills' },
  poolside: { widths: [700, 1300], by: '@marvelous', alt: 'A two-storey villa with a pool, lit at dusk' },
  palms: { widths: [700, 1300], by: 'Mateusz Zatorski', alt: 'Palm trees and a pool beside stone-clad homes in the evening' },
} as const

export type PhotoName = keyof typeof PHOTOS
