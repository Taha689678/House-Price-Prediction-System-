# Testing report (22 December 2026, Windows 11, Python 3.12)

| Check | Command | Result |
|---|---|---|
| Backend tests | `pytest` | 105 passed, 1 skipped |
| Frontend tests | `npm test` | 35 passed in 4 files |
| Type check and build | `npm run build` | succeeded; Vite warns about two files over 500 kB |
| Browser journey, Chrome and Edge, 1366 px and 375 px | `npm run e2e` | all checks passed |
| Python packages | `pip check` | no broken requirements |
| Python vulnerabilities | `pip-audit -r requirements.txt` | none known |
| npm vulnerabilities | `npm audit` | 0 |
| Python lint | `ruff check .` in `backend/` | 12 style findings (9 long lines, 3 `zip` without `strict`), notebooks excluded; no error-class findings |
| Frontend lint | `npm run lint` | one warning, in the shadcn `button.tsx` file |
| Reproducibility | refit of the published model | identical test predictions |

The skipped backend test applies only to a model that guarantees a bigger plot
never costs less. One frontend form test timed out once while model training was
using the processor, and passed on the next runs.

The browser journey covers: every page, an empty form, an unknown locality, a real
estimate compared with the page, the markets chart, the mobile menu, console
errors, sideways scrolling, the intro screen (appears, closes, does not repeat) and the message shown when the API is unreachable.
Screenshots are in [screenshots/](screenshots/).

## Not tested

Firefox and Safari, real phones, screen readers, Lighthouse or loading-time
measurements, load, the Docker image, any hosted deployment, and a clean-copy
installation of this version (last done for 2.0.0).
