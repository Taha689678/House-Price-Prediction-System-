# Final report (22 December 2026)

## 1. Inspected
Data files and cleaning, training and evaluation code, saved models, the API,
the React app, tests, documents and Git branches. Baseline before changes: 88
backend tests passed with 1 skipped, 24 frontend tests passed, build succeeded.

## 2. Datasets
No newer, better and clearly permitted dataset was found
([details](dataset_sources.md)).

## 3. Decision
The existing 35,404 listings are kept. Their licence status is unchanged: the two
training sources state none.

## 4. Model
Histogram Gradient Boosting on log price per marla (3.0.0). It was within 1% of
the lowest cross-validation MAE and is the simpler of the tied models. The larger
gain came from predicting price per marla and not from the algorithm.

## 5. Old and new, same strict test
MAE 25.2 to 21.5 million; median error 17.9% to 16.0%; within 20% 54.6% to
59.4%; R² 0.752 to 0.819; file 46 MB to 1.4 MB. Full table and caveats:
[model_card.md](model_card.md).

## 6-9. Tests and build
[testing_report.md](testing_report.md).

## Other changes
- Sending `NaN` or `Infinity` no longer crashes the API (was a 500 error).
- The model loads at startup; `/health` reports whether one is ready.
- Warnings for unusual sizes and thinly covered property types.
- A likely range per city, built without re-listed homes.
- The result page says what the estimate rests on and which version made it.
- A browser test with screenshots.

## 10. Limitations
- Asking prices, not sale prices; no condition, age or finishing.
- Data collected late 2026 by others, **without a licence**; do not publish the
  service or the data without permission.
- Predictions are immediate, but the market data is not live.
- Very large plots, farm houses and penthouses are unreliable.
- Not deployed; no login or rate limit.

## 11. Run it
From the project root:

```powershell
.\start.ps1
```

Then open http://localhost:5173. First-time setup and required local files:
[README](../README.md).
