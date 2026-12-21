# Dataset requirements

> **Historical.** This describes the 2018–2019 file used by version 1. The current data is described in [dataset_sources.md](dataset_sources.md) and [data_quality_report.md](data_quality_report.md).

## Cleaned training file

Put the original `For_EDA_dataset.csv` in `dataset/raw/`, then run from `backend/`:

```powershell
.\.venv\Scripts\python.exe -m ml.clean
```

It writes `dataset/processed/house_sales_clean.csv`. Neither file is committed.

| Step (in order) | Rows removed |
|---|---|
| Keep "For Sale" only | 43,183 |
| Wrongly converted area ("4,450 Kanal") | 6 |
| Price outside PKR 500,000 to 500 million | 172 |
| Area outside 1 to 400 marla | 119 |
| More than 12 bedrooms or bathrooms | 17 |
| Repeated listing (latest one kept) | 40,724 |

153,430 rows become **69,209**. Zero bedrooms (7,831 rows) and zero bathrooms
(16,305 rows) are left empty, to be filled inside the training pipeline. Six
location spellings are unified.

The limits are judgement calls; change them in `backend/ml/clean.py`. A repeated
listing may sometimes be a separate identical unit, which cannot be told apart.
Still to do inside the training pipeline: group rare locations, and compare
predicting price with predicting its logarithm.

## Model columns

| Column | Type | Allowed in the app |
|---|---|---|
| `city` | category | Faisalabad, Islamabad, Karachi, Lahore, Rawalpindi |
| `location` | category | society or block name |
| `property_type` | category | House, Flat, Upper Portion, Lower Portion, Farm House, Penthouse, Room |
| `area_marla` | number | 1 to 400 |
| `bedrooms` | integer | 1 to 12 |
| `bathrooms` | integer | 1 to 12 |
| `price` | number (PKR) | **target** |

`date_added` is also in the file but is not a model input. If columns change, update
`backend/ml/features.py`, `backend/ml/clean.py`, `backend/app/schemas/prediction.py`
and `frontend/src` (`types/`, `predictionSchema.ts`, `PredictionForm.tsx`).

## Checklist before accepting a dataset

- Source and licence are known and allow academic use.
- Collection date is known (prices change quickly).
- Meaning and unit of every column are documented. Marla size differs between
  regions (about 225 or 272.25 sq ft), so record which one the data uses.
- Price is a sale price or a listing (asking) price; say which in your report.
- No personal information such as names or phone numbers.
