# Model training results

> **Historical.** Results of version 1 (2018–2019 data). For the current model see [model_evaluation_report.md](model_evaluation_report.md).

Trained on 2026-12-21 with scikit-learn 1.10.0. Reproduce from `backend/` with
`python -m ml.clean` then `python -m ml.train`. The full numbers and chosen
settings are saved in `backend/saved_models/model_metadata.json`.

## Method, in simple words

1. The 69,209 cleaned sales were split once: 55,367 for training, 13,842 for testing.
2. Each algorithm was tried on the training rows only, using **3-fold
   cross-validation**: train on two thirds, score on the third, repeat three times.
3. `RandomizedSearchCV` tried up to 6 settings per algorithm (Linear Regression
   has none to try).
4. Each was run twice: predicting the price, and predicting log(price). All
   scores are in rupees either way.
5. The lowest cross-validation RMSE won. Only then was the test set used.

Locations with fewer than 10 training listings share one "rare" group. Missing
bedrooms and bathrooms are filled with the training median.

## Comparison (cross-validation)

| Algorithm | Predicts | MAE (PKR) | RMSE (PKR) | R² |
|---|---|---|---|---|
| **Gradient Boosting** | price | 6.30 million | **15.39 million** | **0.834** |
| Random Forest | price | 6.22 million | 15.67 million | 0.828 |
| Gradient Boosting | log price | 6.18 million | 16.12 million | 0.818 |
| Random Forest | log price | **6.14 million** | 16.66 million | 0.805 |
| Decision Tree | log price | 6.51 million | 17.03 million | 0.796 |
| Decision Tree | price | 6.67 million | 17.08 million | 0.795 |
| Linear Regression | price | 11.13 million | 23.56 million | 0.611 |
| Linear Regression | log price | 15.75 million | 563 million | -239 |

- **MAE** is the average size of the mistake. **RMSE** punishes large mistakes
  more. MSE is RMSE squared. **R²** is the share of price differences the model
  explains (1 is perfect).
- Linear Regression with log price failed because turning a large log value back
  into rupees can explode into an enormous number.

## Final test scores (Gradient Boosting)

Settings: 400 trees, depth 7, learning rate 0.05.

| Metric | Model | Guessing the median price every time |
|---|---|---|
| MAE | 6.21 million | 17.81 million |
| RMSE | 15.16 million | 39.25 million |
| MSE | 2.30 x 10^14 | 1.54 x 10^15 |
| R² | 0.836 | -0.10 |

On training rows R² is 0.897, so there is some overfitting, but not severe.

## How accurate is one estimate?

The **typical error is 20%** (median). 26% of estimates are within 10% of the
listed price and 49% within 20%.

| Group | Typical error |
|---|---|
| Islamabad | 17.5% |
| Lahore | 19.0% |
| Rawalpindi | 20.5% |
| Karachi | 22.4% |
| Faisalabad | 26.4% |
| Farm House (84 test rows) | 43% |
| Price under 10 million | 27% (tends to estimate about 20% too high) |
| Price over 100 million | 19% (tends to estimate about 10% too low) |

## Limitations

- **The win is narrow.** Gradient Boosting beats Random Forest by under 2% in
  RMSE. By MAE, Random Forest (log price) would have been chosen.
- **The search was small.** The winner used the largest tree count and depth
  offered, so a wider search might improve it.
- **Impossible estimates:** 5 test rows (0.04%) got a negative price. The API
  refuses any estimate below PKR 500,000 with an explanation.
- **Odd combinations:** unusual inputs (many bedrooms on a very small plot) can
  give estimates that do not rise smoothly with area.
- **Repeats:** near-identical listings with different prices can fall on both
  sides of the split, which may make scores slightly optimistic.
- Prices are **2018-2019 asking prices** in five cities.

## Verification of the saved model (2026-12-21)

- The saved file loads and, on the same test rows, reproduces the MAE, MSE, RMSE
  and R² above exactly.
- The running API returns PKR 29,469,617 for a 10 marla house in DHA Defence,
  Lahore, with 4 bedrooms and 4 bathrooms.
- All 29 backend tests pass.
- The rule that refuses estimates below PKR 500,000 was added **after** looking
  at the test predictions. It does not change the model or any score above.
- The model file is not in Git (it is built from data whose licence is unknown).
  Keep a backup, or rebuild it with `ml.clean` and `ml.train`.
