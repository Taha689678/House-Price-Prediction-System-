# Testing report (21 December 2026, Windows 11, Python 3.12)

## Automated tests

| Check | Command | Result |
|---|---|---|
| Backend tests (project, with model) | `pytest` | 88 passed, 1 skipped |
| Backend tests (clean copy, no model) | `pytest` | 85 passed, 4 skipped |
| Python packages | `pip check` | no broken requirements |
| Frontend tests | `npm test` | 20 passed in 3 files |
| Frontend build (includes type check) | `npm run build` | succeeded; warning: main file 684 kB (222 kB gzipped) |
| Lint | `npm run lint` | one warning, in the shadcn `button.tsx` file |
| npm packages | `npm audit --omit=dev` | 0 vulnerabilities |

The skip with a model is the "bigger plot never costs less" test, which applies
only to a model that guarantees it. The extra skips without a model are the
end-to-end tests. Covered: cleaning, name matching, pipeline, grouping of
identical inputs, training and saving, every API endpoint and refusal, the form,
results and analytics pages.

## Clean-copy test of the setup steps

Only the files Git would keep were copied to an empty folder.

| Step | Result |
|---|---|
| Create environment, `pip install -r requirements.txt` | succeeded on the third attempt; the first two stopped on network time-outs |
| `python -m ml.sources` with the downloaded files | 35,404 rows, file identical to the project's (same SHA-256) |
| `npm ci`, `npm test`, `npm run build` | succeeded |
| Model training | **not repeated** in the clean copy |

## Manual checks of the running application

| Check | Result |
|---|---|
| Form to result (Lahore, "dha  defence" typed loosely) | PKR 50,594,632 with range, version and dates |
| Unknown locality | refused with a message on the field |
| Locality from another city (API) | refused, naming the cities where it exists |
| Karachi flat (API) | refused: not enough data |
| Analytics page | real figures from the model's metadata |
| Phone width (375 px), prediction page | no sideways scrolling |
| `start.ps1` | both servers answered on the second run; on the first, run during a package install, the API did not answer within 40 seconds (cause not found) |

## Observed model behaviour

With only the area changed, 5 of 160 steps in 40 Lahore localities gave a lower
estimate for a bigger plot.

## Not tested

Docker image (the Docker service was not running), any hosted deployment,
automated browser tests, other browsers or operating systems, load.
