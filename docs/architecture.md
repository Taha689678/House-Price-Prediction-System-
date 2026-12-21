# Architecture

```
listing files -> ml.sources (clean) -> ml.train (compare, evaluate, save)
                                              |
                                  saved_models/ (pipeline + metadata)
                                              |
React app  <---- HTTP/JSON ---->  FastAPI (validate, predict)
```

| Part | Responsibility |
|---|---|
| `ml/sources.py` | one layout for all sources; fixed cleaning limits |
| `ml/localities.py` | name matching and the catalogue of known places |
| `ml/preprocessing.py`, `ml/models.py` | pipeline and candidates |
| `ml/train.py` | group split, search, selection, evaluation, versioning |
| `ml/experiments.py`, `ml/report.py` | comparisons, figures, reports |
| `ml/clean.py` | the historical 2018–2019 file, kept for comparison |
| `app/services` | loads the model; refuses what the data cannot support |
| `frontend/src` | form, results, markets |
| `frontend/e2e` | browser test of the running application |

The preprocessing is saved with the model, so training and prediction cannot
differ. The metadata carries the locality catalogue, supported types, limits and
scores, so the API and the web app show only what that model knows.

## Why there is no database

Nothing is created by users that must be kept: no accounts, no saved history,
and listings change only when the model is retrained. CSV files and Joblib are
enough. A database (for example SQLite or PostgreSQL) would be justified if
accounts, prediction history or a continuously updated listing store were added.
