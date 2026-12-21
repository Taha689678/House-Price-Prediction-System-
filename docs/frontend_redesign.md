# Frontend redesign (21 December 2026)

The web app was redesigned for home buyers and sellers. The API, model and data are unchanged.

## Pages

| Route | Page |
|---|---|
| `/` | full-width photograph, how it works with a 3D house, city prices, features, accuracy, call to action |
| `/predict` | grouped valuation form with size shortcuts, room steppers and a 3D preview |
| `/results` | price, range, property summary, plain-language limits, copy summary |
| `/analytics` | "Markets": prices by city, busiest localities, what can be valued |
| `/about` | how estimates work, accuracy by city, limits, photo credits |

Model names, scores, API status and model comparisons were removed from the screens. They remain in the
reports in this folder and in `GET /api/model-info`.

## Intro screen

A line drawing of a house and a tower builds itself, windows light up in turn, and the
name appears. Visitors can click windows, move the pointer to tilt the drawing, or skip
with the button or Escape. It closes once the valuation service has answered (at least
2.8 s, at most 6 s), says so if the service is unavailable, plays once per browser
session, and is almost instant when reduced motion is preferred. Code:
`components/SplashScreen.tsx`.

## Design

Charcoal, ivory, stone, sage and champagne; Playfair Display for headings, Manrope for the interface.
Motion is limited to one-time reveals, a slight drift of the hero photograph and count-ups, and respects
the reduced-motion setting. The 3D model is built from simple shapes in `components/maquette/`, so there
is no model file to download; browsers without WebGL get the flat plot drawing.

## Performance

| Download (gzipped) | Size | When |
|---|---|---|
| Main script | 183 kB (was 222 kB before the redesign; the intro screen adds about 5 kB) | first visit |
| Valuation page | 41 kB | on visiting |
| 3D renderer (`three`) | 135 kB | when a 3D view comes near |
| Markets page with charts | 116 kB | on visiting |

On a 375 px screen the home page had a layout shift score of 0 after a fix, and no page scrolled
sideways. Loading times (LCP, FCP) and Lighthouse scores were **not** measured: the in-app browser did
not report them.

## Checks

`npm test` 24 passed; `npm run build` succeeded (two script files are over Vite's 500 kB warning);
`npm run lint` one warning in the shadcn button file; `npm audit --omit=dev` 0 vulnerabilities.

## Not done

Testing on real phones or other browsers, automated browser tests, a screen-reader pass, deployment.
The name "Qeemat" is a placeholder: check it is free to use before publishing.
