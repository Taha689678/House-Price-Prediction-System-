# Model card: house price model 3.0.0

| | |
|---|---|
| Task | estimate the asking price (PKR) of a residential property |
| Algorithm | Histogram Gradient Boosting predicting log price per marla, multiplied by area |
| Inputs | area, bedrooms, bathrooms, city, locality, phase or block (optional), property type |
| Preprocessing | inside the saved pipeline: median filling with markers; place names replaced by learned price levels (cross-fitted target encoding) |
| Training data | 28,615 listings; test 6,789; see [dataset_sources.md](dataset_sources.md) |
| Selection | lowest cross-validation MAE; within 1% the simpler model wins (fixed before training) |
| File | `backend/saved_models/house_price_model.joblib` (1.4 MB) with `model_metadata.json` |
| Versions | `saved_models/versions/<version>/`; 2.0.0 is kept there, version 1 in `saved_models/backup_v1/` |

## Intended use

Coursework, demonstration, and a rough first idea of an asking price.

**Not for** buying, selling, lending, tax or legal decisions.

## Old and new on the same test

Both designs were fitted on the same training rows and scored on the same 6,789
test listings.

| Measure | 2.0.0 design (Random Forest) | 3.0.0 |
|---|---|---|
| MAE, PKR million | 25.20 | **21.51** |
| RMSE, PKR million | 67.69 | **57.71** |
| R² | 0.752 | **0.819** |
| Median error | 17.9% | **16.0%** |
| Within 10% | 29.7% | **32.6%** |
| Within 20% | 54.6% | **59.4%** |

The MAE gain is PKR 3.0 to 4.4 million (95% bootstrap interval). Version 2.0.0
was published with 14.5% and MAE 17.3 million, measured on an easier split in
which re-listed homes could appear on both sides.

On separately collected listings the published 2.0.0 and 3.0.0 are close:
Lahore MAE 18.1 to 17.7 million; Islamabad MAE 19.0 to **20.7** million (worse),
with the same median error (12.4%).

## By city (median error)

Faisalabad 10.3%, Islamabad 14.2%, Karachi 16.7%, Lahore 17.4%, Rawalpindi 18.1%.
A city left out of training entirely scores 21% to 45%.

## Known problems

- Very large plots can be far too high: a 200 marla house in Faisalabad was
  estimated at PKR 1.04 billion against an asking price of 260 million. This
  makes Faisalabad's R² negative although its typical error is low. The API warns
  when the size is outside what 98 in 100 training homes of that type have.
- Farm House (43% median error) and Penthouse (25%) estimates are weak.
- Localities not seen in training score 24% median error, so the app refuses them.
- The likely range held 78% of test listings; it is per city, not per property.
- No condition, age, floor, furnishing or corner position: the data lacks them.
- The leading candidates differ by under 1% in cross-validation error.

## Fairness and ethics

The data over-represents some cities and expensive societies; people in poorly
covered areas get no estimate or a worse one. No names or contact details are
used by the model. The training data has no licence.

## When to retrain

When a newer snapshot is available, or after about six months: the application
warns once the newest listing is older than 180 days.

## Loading safety

Joblib files can run code when loaded. Load only models you trained yourself.
