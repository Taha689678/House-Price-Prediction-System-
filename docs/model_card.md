# Model card: house price model 2.0.0

| | |
|---|---|
| Task | estimate the asking price (PKR) of a residential property |
| Algorithm | Random Forest (150 trees) on log price |
| Inputs | area, bedrooms, bathrooms, city, locality, phase or block (optional), property type |
| Preprocessing | inside the saved pipeline: median filling with markers; place names replaced by learned price levels (cross-fitted target encoding) |
| Training data | 28,571 listings; test 6,833; see [dataset_sources.md](dataset_sources.md) |
| Selection | lowest cross-validation MAE, fixed before training |
| File | `backend/saved_models/house_price_model.joblib` (about 46 MB) with `model_metadata.json` |
| Versions | `saved_models/versions/<version>/`; version 1 kept in `saved_models/backup_v1/` |

## Intended use

Coursework, demonstration, and a rough first idea of an asking price.

**Not for** buying, selling, lending, tax or legal decisions.

## Performance

Median error 14.5%, within 20% for 63% of test listings, R² 0.838, MAE PKR 17.3
million. Weaker for localities it has not seen (25.7% median error), farm houses
(37%) and Karachi (19.9%). Full tables:
[model_evaluation_report.md](model_evaluation_report.md).

## Which inputs matter

Area most, then locality, city, phase or block, bedrooms, property type and
bathrooms (test-set permutation importance).

## Known problems

- Raising only the area occasionally lowers the estimate slightly (5 of 160
  steps in a check of 40 Lahore localities). A monotonic model was tried and had
  a slightly higher error, so the rule did not select it.
- The likely range held 78% of test listings; it is not specific to one property.
- Bedrooms and bathrooms are sometimes wrong or missing in the adverts.
- The leading algorithms differ by under 1% in cross-validation error.

## Fairness and ethics

The data over-represents some cities and expensive societies; people in poorly
covered areas get no estimate or a worse one. No names or contact details are
used by the model. The training data has no licence.

## When to retrain

When a newer snapshot is available, or after about six months: the application
warns once the newest listing is older than 180 days.

## Loading safety

Joblib files can run code when loaded. Load only models you trained yourself.
