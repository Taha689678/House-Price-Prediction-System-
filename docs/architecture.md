# Architecture and decisions

```
React page -> hook (TanStack Query) -> service (Axios)
          -> FastAPI route -> service -> saved Scikit-learn Pipeline
```

| Decision | Reason in simple words |
|---|---|
| Routes only receive requests; `services/` does the work | Logic can be tested and changed without touching URLs |
| Preprocessing and model saved as one Pipeline | A prediction is prepared exactly like the training data |
| Split before fitting anything | The test set stays unseen, so scores are honest (no data leakage) |
| Best model picked by cross-validation on training data | The test set is used once, only for the final score |
| Model missing gives HTTP 503 | The app never invents a price |
| Column names live in `ml/features.py` | One place to edit when the dataset is known |
| No database yet | Nothing needs to be stored between requests |

## Adding PostgreSQL later

Add `backend/app/db/` (SQLAlchemy models and session), a `history_service.py` in
`services/`, and a `DATABASE_URL` setting. Existing routes and ML code do not
need to change.
