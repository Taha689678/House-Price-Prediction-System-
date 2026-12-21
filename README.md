# House Price Prediction System

[![CI](https://github.com/Taha689678/House-Price-Prediction-System-/actions/workflows/ci.yml/badge.svg)](https://github.com/Taha689678/House-Price-Prediction-System-/actions/workflows/ci.yml)

A web application that estimates the **asking price** of a residential property
in Pakistan with machine learning. Academic Data Science project.

**Current model:** Histogram Gradient Boosting on price per marla, version 3.0.0,
trained on listings posted almost entirely in September to November 2026 (35,404
after cleaning). On held-out listings, half of the estimates are within **16.0%**
of the listed price (R² 0.819). Re-listed adverts are kept on one side of the
split, so this is stricter than the 14.5% reported for version 2.0.0; on the same
strict test the old design scores 17.9%.

> These are estimates of what sellers ask, not of what homes sell for. They are
> not property valuations.

![Home page](docs/screenshots/home-desktop.png)

| Estimate | Markets |
|---|---|
| ![Estimate](docs/screenshots/result-desktop.png) | ![Markets](docs/screenshots/markets-desktop.png) |

## Problem and objectives

Property prices in Pakistan vary greatly between cities and localities, and the
project's first model was trained on 2018–2019 data. The objectives were to use
recent data, compare several regression algorithms honestly, and serve the best
one through a web application that says what it does not know.

## Features

- Price estimate with a likely range, data dates and warnings
- Locality suggestions; unknown or wrong-city localities are refused
- Markets page: asking prices by city and busiest localities
- An animated intro, shown once per visit, that waits for the valuation service (skippable; shorter with reduced motion)
- Photography, a 3D house preview and a phone-friendly layout ([details](docs/frontend_redesign.md))
- Five cities: Lahore, Islamabad, Rawalpindi, Karachi (houses only), Faisalabad (houses only)

## Technology

React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, Axios, TanStack
Query, React Hook Form, Zod, Recharts, Framer Motion, Three.js. Python 3.12, FastAPI,
Pydantic, Uvicorn. Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn, Jupyter,
Joblib. No database: see [docs/architecture.md](docs/architecture.md).

## Project structure

```
backend/app/     API
backend/ml/      data, training, evaluation, notebook
backend/tests/
dataset/         external/, raw/, processed/ (not in Git), reports/
docs/            reports and figures
frontend/src/    web app
start.ps1        starts both servers
```

## Installation

Needs Python 3.12, Node.js 24 and Git. Windows PowerShell, from the project root:

```powershell
cd backend; python -m venv .venv; .\.venv\Scripts\python.exe -m pip install -r requirements.txt; cd ..
```

```powershell
cd frontend; npm ci; cd ..
```

## Get the data and train

The data and the trained model are **not in Git**. Download the source files
listed in [docs/dataset_sources.md](docs/dataset_sources.md) (S1 and S2 for
training), then from `backend/`:

```powershell
.\.venv\Scripts\python.exe -m ml.sources
```

```powershell
.\.venv\Scripts\python.exe -m ml.train --publish
```

Training took under an hour on a four-core laptop. `--publish` makes the
new model the one the API serves; without it the model is only saved under
`saved_models/versions/`.

Optional, to rebuild the comparisons, reports and notebook. These also need the
2019 file (`dataset/raw/For_EDA_dataset.csv`), source S3, and for
`ml.experiments` the version 1 model in `saved_models/backup_v1/`, which exists
only on the original computer.

```powershell
.\.venv\Scripts\python.exe -m ml.clean; .\.venv\Scripts\python.exe -m ml.experiments; .\.venv\Scripts\python.exe -m ml.report
```

```powershell
.\.venv\Scripts\python.exe -m jupyter nbconvert --to notebook --execute --inplace ml\notebooks\01_data_exploration.ipynb
```

## Run

```powershell
.\start.ps1
```

Then open http://localhost:5173. The API's own page is http://localhost:8000/docs.
To run them separately:

```powershell
cd backend; .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

```powershell
cd frontend; npm run dev
```

## API

`GET /api/health`, `GET /api/localities?city=`, `POST /api/predict`,
`GET /api/model-info`. Details: [docs/api_documentation.md](docs/api_documentation.md).

## Tests

```powershell
cd backend; .\.venv\Scripts\python.exe -m pytest
```

```powershell
cd frontend; npm test; npm run build; npm run lint
```

With both servers running, a browser test of the whole journey (needs Chrome and
Edge; screenshots go to `docs/screenshots/`):

```powershell
cd frontend; npm run e2e
```

## Data, preprocessing and findings

Sources: two snapshots of Zameen.com listings from October and November 2026,
collected by other people and published on GitHub **without a licence**.
Cleaning removes impossible prices and areas and repeated adverts, using fixed
limits. [Sources](docs/dataset_sources.md),
[comparison](docs/dataset_comparison_2026.md),
[quality](docs/data_quality_report.md), [EDA](docs/eda_report.md).

Main findings: prices are strongly skewed; area and locality matter most; median
house asking price per marla is 2.2 to 2.6 times the 2018–2019 level.

## Models and results

Linear Regression, Decision Tree, Random Forest, Extra Trees, Gradient Boosting
and Histogram Gradient Boosting (plain and monotonic), on price, log price and
log price per marla. [Comparison](docs/model_comparison_report.md),
[evaluation](docs/model_evaluation_report.md), [model card](docs/model_card.md),
[final report](docs/final_report.md).

## Limitations

- Asking prices from one website, one snapshot; they will age.
- No licence for the training data: do not redistribute it, and resolve this before any public use.
- Karachi is based on 1,330 houses from one week. No Karachi flats.
- Farm House and Penthouse estimates are weak (typical error 43% and 25%).
- Very large plots can be badly overestimated; the app warns about unusual sizes.
- A few large properties have very large errors.
- Not deployed. No login or rate limit.

## Future work

Ask the data authors for permission or find licensed data; collect a new
snapshot every few months; find actual sale prices; improve Karachi coverage;
predict a range with quantile models; a property-age or condition field if data becomes available.
