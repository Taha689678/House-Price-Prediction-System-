# Project completion report (21 December 2026)

> Describes version 2.0.0. For the current state see [final_report.md](../final_report.md).

## 1. What was done

The project moved from 2018–2019 data to 2026 listings, with new cleaning,
analysis, model comparison, versioned model, locality validation in the API, an
updated web app, tests and documentation.

## 2. Data sources

Two GitHub snapshots of Zameen.com listings: October 2026 (Lahore, Islamabad,
Rawalpindi, Faisalabad) and the Karachi part of a November 2026 file. They were
chosen for recency, size, locality detail and dates. **Neither has a licence.**
Two other samples were used only for outside testing. Details:
[dataset_sources.md](../dataset_sources.md), [comparison](../dataset_comparison_2026.md).

## 3. Before and after

| | Before | After |
|---|---|---|
| Listings used | 69,209 | 35,404 |
| Listed between | Aug 2018 to Jul 2019 | Oct 2023 to Nov 2026, almost all Sep to Nov 2026 |
| Typical error on 2026 test listings | 54.6% | 14.5% |
| R² on 2026 test listings | 0.329 | 0.838 |

On its own 2019 test data the old model had R² 0.836 and typical error 20.4%;
those numbers are not comparable with the new ones.

## 4. Final model

Random Forest 2.0.0: MAE PKR 17.3 million, RMSE 49.4 million, R² 0.838, median
error PKR 5.0 million (14.5%), within 10% for 37% and within 20% for 63% of
6,833 test listings. [Evaluation](../model_evaluation_report.md).

## 5. Files

New: `backend/ml/` (`sources.py`, `localities.py`, `experiments.py`,
`report.py`), three backend test files, `Dockerfile`, frontend charts, tables
and tests, `start.ps1`, reports in `docs/`. Changed: backend pipeline and API,
notebook, frontend pages, README. Removed: `MetricsChart.tsx` (replaced).
`git status` gives the full list. Original datasets and the version 1 model are
unchanged (`saved_models/backup_v1/`); Git tag `pre-upgrade-2026` marks the
starting point.

## 6. Tests

[testing_report.md](../testing_report.md).

## 7. Acceptance checklist

Met (24): architecture inspected; data stored locally; observation dates
documented; originals preserved; reproducible cleaning; EDA notebook runs;
visualisations; several models compared; identical inputs kept out of both sides
of the test; selection justified; preprocessing saved with model; metadata and
version; API works; locality normalisation; wrong city or locality refused;
form; results page; analytics on real data; frontend build; backend tests;
frontend tests; documentation; limitations and data age explained; no invented
data or scores.

Partly met (3):

- **Sources verified:** origin and dates checked, permission to use not obtained.
- **End-to-end workflow:** tested through the API and by hand in a browser; no
  automated browser test.
- **Setup instructions:** verified except training, on a clean copy of the same computer.

**Completion: about 94%** (24 met plus 3 counted as half, out of 27). This
measures the checklist, not readiness for public use.

## 8. What remains

- Data permission, before any publication of the data or a public service.
- Deployment: not done. Docker image never built.
- Old against new and outside-sample results are in the reports, not on the Analytics page.
- Weak areas: Karachi, farm houses, penthouses, very expensive homes, unseen localities.
- A bigger plot occasionally gets a slightly lower estimate.

## 9. Commands to run the application

On this computer, from the project root:

```powershell
.\start.ps1
```

Then open http://localhost:5173. First-time setup: [README](../../README.md).
