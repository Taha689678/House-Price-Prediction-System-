// Stand-ins for API responses, used only by tests.
import type { LocalitiesResponse, ModelInfoResponse, PredictionResponse } from '@/types/api'

export const modelInfo: ModelInfoResponse = {
  available: true,
  message: 'A trained model is available.',
  model_name: 'hist_gradient_boosting',
  model_version: '9.9.9',
  trained_at: '2030-01-15T09:00:00+00:00',
  selection_rule: 'lowest cross-validation MAE',
  train_rows: 800,
  test_rows: 200,
  metrics: {
    mae: 1_500_000, mse: 4e13, rmse: 6_300_000, r2: 0.512,
    median_ae: 900_000, median_percent_error: 33.3, within_10_percent: 21, within_20_percent: 41,
  },
  baseline_metrics: { mae: 9_000_000 },
  comparison: [
    { model: 'linear_regression', log_target: true, mae: 3_000_000, rmse: 8_000_000, r2: 0.4 },
    { model: 'hist_gradient_boosting', log_target: true, mae: 1_400_000, rmse: 6_000_000, r2: 0.55 },
  ],
  feature_importance: { area_marla: 5_000_000, location: 2_000_000 },
  evaluation: {
    by_city: { Lahore: { rows: 150, mae: 1_200_000, median_percent_error: 11.1, r2: 0.7 } },
    random_split: { rows: 200, mae: 1_300_000, median_percent_error: 30, r2: 0.6 },
    chronological: { rows: 200, mae: 1_600_000, median_percent_error: 35, r2: 0.5 },
    unseen_locality: { rows: 1000, mae: 2_100_000, median_percent_error: 44, r2: 0.3 },
    range: { low_factor: 0.8, high_factor: 1.25, test_coverage_percent: 79 },
  },
  experiments: {},
  data: {
    rows: 1000,
    first_date: '2026-09-01',
    last_date: '2026-11-27',
    localities: 42,
    cities: { Lahore: 700, Karachi: 300 },
    property_types: { House: 900, Flat: 100 },
    price: { min: 2_000_000, median: 30_000_000, mean: 40_000_000, max: 500_000_000 },
    median_price_by_city: { Lahore: 30_000_000, Karachi: 35_000_000 },
  },
  coverage: {},
  supported: { Lahore: ['Flat', 'House'], Karachi: ['House'] },
}

export const localities: LocalitiesResponse = {
  city: 'Lahore',
  property_types: ['Flat', 'House'],
  localities: [
    { name: 'DHA Defence', listings: 150, sublocations: ['DHA Phase 6'] },
    { name: 'Johar Town', listings: 5, sublocations: [] },
  ],
}

export const prediction: PredictionResponse = {
  predicted_price: 12_345_678,
  price_low: 10_000_000,
  price_high: 15_000_000,
  currency: 'PKR',
  model_name: 'hist_gradient_boosting',
  model_version: '9.9.9',
  city: 'Karachi',
  location: 'Test Block 7',
  sublocation: null,
  locality_listings: 40,
  typical_percent_error: 17.4,
  data_first_date: '2026-09-01',
  data_last_date: '2026-11-27',
  warnings: ['Based on asking prices listed up to 2026-11-27, not on completed sales.'],
}
