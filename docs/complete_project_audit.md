# Complete Project Audit

> **Superseded.** This audit describes the project before the 2026 upgrade. See [project_completion_report.md](project_completion_report.md).

**Audit date:** 21 December 2026. **Audit only:** no code, data, model or setting
was changed, and nothing was retrained. This report is the only file added.

Evidence labels: **Verified** (run or read during this audit), **Inferred**
(reasoned from evidence), **Not verified** (could not be checked).

## Summary

| Question | Answer |
|---|---|
| Training file | `dataset/processed/house_sales_clean.csv`, built from `For_EDA_dataset.csv` |
| Records | 168,446 raw, 153,430 pre-processed by the publisher, **69,209** used |
| Attributes | 6 model inputs + 1 target (raw file has 20 columns) |
| Newest data | **18 July 2019**, about 7 years 5 months old |
| Preprocessing | Implemented and working |
| EDA | **Not complete**: no charts, notebook never run |
| Models trained | 4 algorithms, 8 variants |
| Best model | Gradient Boosting, test R² 0.836, median error 20.4% |
| Database | Not needed |
| Overall progress | **About 64%** |
| Reliable for 2026 prices? | **No** |

## 1. Dataset information

### Files and source

| File | Rows | Columns | Role |
|---|---|---|---|
| `House_Price_dataset.csv` | 168,446 | 20 | Raw original. In `Downloads\archive (1)`, not in the project |
| `For_EDA_dataset.csv` | 153,430 | 15 (one is a row number) | Input to cleaning, copied to `dataset/raw/` |
| `Cleaned_data_for_model.csv` | 99,499 | 9 | Not used |
| `house_sales_clean.csv` | 69,209 | 8 | **Used for training** |

- **Original source:** the listings come from `zameen.com` (**verified** from the
  `page_url` column).
- **Where you downloaded it:** **not verified.** The folder name suggests a
  Kaggle archive. A mirror on
  [Open Data Pakistan](https://opendata.com.pk/dataset/property-data-for-pakistan)
  offers "Zameen Updated.csv" for the same five cities, credits
  [a Kaggle upload by Huzefa Khan](https://www.kaggle.com/datasets/huzzefakhan/zameencom-property-data-pakistan),
  and labels it Creative Commons Attribution. That this is your exact file is
  **not verified**, and the label was set by a re-poster, not by Zameen.
- **Publication date:** **not verified.** The Kaggle pages did not load their details.
- **Listing dates (verified):** 5 August 2018 to 18 July 2019. 62,082 of the used
  rows are from 2019 and 7,127 from 2018.
- **Age in December 2026:** 7 years 5 months (newest) to 8 years 4 months (oldest).
- **Price type:** **advertised asking prices**, not completed transactions
  (**inferred** from the listing pages and `For Sale` / `For Rent` labels).
- **Currency:** PKR (**inferred**; there is no currency column).

### Raw columns (meanings inferred from names and values; no data dictionary)

| Column | Meaning | Kind |
|---|---|---|
| `property_id` | Listing identifier | identifier |
| `location_id` | Locality identifier | identifier |
| `page_url` | Listing web address | text |
| `property_type` | House, Flat, etc. | categorical |
| `price` | Asking price or monthly rent, PKR | numerical, **target** |
| `location` | Locality or society | categorical |
| `city` | City | categorical |
| `province_name` | Province | categorical |
| `latitude`, `longitude` | Map position | numerical |
| `baths`, `bedrooms` | Room counts (0 often means not entered) | numerical |
| `area` | Size with unit, for example "4 Marla" | text |
| `purpose` | For Sale or For Rent | categorical |
| `date_added` | Listing date | date |
| `agency`, `agent` | Who advertised (personal or business names) | categorical |
| `Area Type` | Marla or Kanal | categorical |
| `Area Size` | Number part of `area` | numerical |
| `Area Category` | Size band | categorical |

### Training file columns

| Column | Meaning | Kind | Used as input |
|---|---|---|---|
| `city` | City | categorical | yes |
| `location` | Locality | categorical | yes |
| `property_type` | Type of home | categorical | yes |
| `area_marla` | Size in marla (1 kanal = 20 marla) | numerical | yes |
| `bedrooms` | Bedrooms | numerical | yes |
| `bathrooms` | Bathrooms | numerical | yes |
| `price` | Sale asking price, PKR | numerical | **target** |
| `date_added` | Listing date | date | no |

The size of a marla in square feet is not stated in the data (**not verified**).

### Coverage (verified)

| City | Rows | Locality names | Most listed |
|---|---|---|---|
| Karachi | 25,730 | 197 | DHA Defence, Gulistan-e-Jauhar, Gulshan-e-Iqbal Town |
| Lahore | 21,908 | 619 | DHA Defence, Bahria Town, Johar Town |
| Islamabad | 11,206 | 192 | DHA Defence, E-11, G-13 |
| Rawalpindi | 7,563 | 266 | Bahria Town Rawalpindi, Adiala Road, Gulraiz |
| Faisalabad | 2,802 | 255 | Satiana Road, Eden Valley, Canal Road |

There are 1,447 distinct locality names (1,529 city and locality pairs).

**Property types:** House 49,613; Flat 16,496 (apartments); Upper Portion 1,619;
Lower Portion 746; Farm House 446; Penthouse 268; Room 21. **No plots and no
commercial property.**

## 2. Data preprocessing audit

Verified: running `clean_sales` on the input again reproduces the training file
exactly.

| Step | Status | File | Method | Remaining problems |
|---|---|---|---|---|
| Missing values | Done | `ml/clean.py`, `ml/preprocessing.py` | Zero rooms become missing; median (numbers) and most frequent (categories) imputing | Bathrooms are missing in 23.6% and bedrooms in 11.3% of rows |
| Duplicate removal | Done | `ml/clean.py` | Same city, locality, type, area, rooms and price; latest kept | Same property at a changed price remains |
| Outliers | Partly | `ml/clean.py` | Fixed limits: price 500,000 to 500 million, area 1 to 400 marla, rooms up to 12 | Judgement limits; no check by price per marla or by city |
| Inconsistent values | Partly | `ml/clean.py` | 6 spelling variants unified; 6 wrongly converted areas removed | Bad rows listed by row number, so this only works for this file. Locality naming not fully reviewed |
| Categorical encoding | Done | `ml/preprocessing.py` | One-hot; localities under 10 training rows grouped (528 of 1,396 kept) | Exact text match: capitals matter |
| Numerical scaling | Done | `ml/preprocessing.py` | `StandardScaler` | Not needed for tree models, harmless |
| Feature selection | Manual only | `ml/features.py` | Six features chosen by reasoning | No statistical selection or ablation test |
| Feature engineering | Minimal | `ml/clean.py` | Renaming; rare-locality grouping | No new features (date, coordinates, locality price level). Marla conversion was done by the publisher |
| Train/test split | Done | `ml/preprocessing.py` | Random 80/20, seed 42 (55,367 / 13,842) | No time-based or unseen-locality split |
| Leakage prevention | Mostly | `ml/models.py`, `ml/train.py` | Preprocessing fitted inside the pipeline on training folds only | See the caveats in section 4 |
| Reusable pipeline | Done | saved model | `ColumnTransformer` + model in one `Pipeline` | Cleaning step is tied to this file's format |

The publisher's earlier step (168,446 to 153,430 rows) is undocumented, so it
cannot be audited.

## 3. Exploratory data analysis

| Analysis | Status | What exists |
|---|---|---|
| Price distribution | Partial | Percentile table in `docs/dataset_inspection_report.md`; histogram cell not run |
| Price by city | Partial | 5 marla median table in the same report; no chart |
| Area versus price | **Missing** | |
| Bedrooms versus price | **Missing** | |
| Bathrooms versus price | **Missing** | |
| Correlation heatmap | **Missing** | Code cell exists, never run |
| Outlier analysis | Done (tables) | Sections 5 and 6 of the inspection report |
| Feature relationships | **Missing** | |

- **Notebook:** `backend/ml/notebooks/01_data_exploration.ipynb`. All 6 code cells
  have no execution count and no output (**verified**).
- **Chart images:** none in the project.
- The README ticks Phase 4 as "dataset selection and exploration". Selection and
  inspection were done; **visual EDA was not.**
- For reference only (computed during this audit, not a project deliverable):
  correlation with price is 0.50 for area, 0.47 for bathrooms, 0.45 for bedrooms.

## 4. Machine learning models

Four algorithms, each trained on price and on log price (8 variants). Numbers are
3-fold cross-validation on training rows, from
`backend/saved_models/model_metadata.json`.

| Algorithm | Target | MAE (million) | RMSE (million) | R² |
|---|---|---|---|---|
| Gradient Boosting | price | 6.30 | **15.39** | **0.834** |
| Random Forest | price | 6.22 | 15.67 | 0.828 |
| Gradient Boosting | log | 6.18 | 16.12 | 0.818 |
| Random Forest | log | **6.14** | 16.66 | 0.805 |
| Decision Tree | log | 6.51 | 17.03 | 0.796 |
| Decision Tree | price | 6.67 | 17.08 | 0.795 |
| Linear Regression | price | 11.13 | 23.56 | 0.611 |
| Linear Regression | log | 15.75 | 563.05 | -238.98 |

- **Tuning:** `RandomizedSearchCV`, up to 6 settings per tree model, 3 folds. A
  small search. The winner sits at the largest tree count and depth offered.
- **Test scores of the deployed model (reproduced in this audit):** R² 0.836,
  MAE 6.21 million, RMSE 15.16 million, median error 20.4%. Guessing the median
  price gives MAE 17.81 million.
- **Deployed = best by the chosen rule (lowest CV RMSE):** yes. By MAE, Random
  Forest on log price would have won.
- **Saved model:** `backend/saved_models/house_price_model.joblib`, includes
  preprocessing (544 encoded columns) and 400 trees of depth 7. Not in Git.
- **What the model relies on:** area 73.6%, locality 12.6%, city 5.6%, type 5.0%,
  bedrooms 2.1%, bathrooms 1.1% (tree importance, which is only indicative).

### Is it reliable?

**No, not for real-world decisions.** It is a reasonable academic baseline for
2018-2019 asking prices.

| Measure (test rows) | Value |
|---|---|
| Within 10% of the listed price | 26% |
| Within 20% | 49% |
| 1 estimate in 10 is wrong by more than | 67% |
| Training R² (some overfitting) | 0.897 |

**Caveats on the 0.836 score, not reported before:**

- 59.5% of test rows have the same six inputs as some training row (at a
  different price). On the other 40.5%, R² is **0.787** and median error
  **23.8%**. For a property unlike any in training, expect the lower figures.
- The test rows were later inspected, and a serving rule (refuse below PKR
  500,000) was added as a result. Scores are unchanged by it.
- 5 test rows get a negative price from the model; the API refuses these.

### Problems found by calling the API

| Request (10 marla Lahore house, 4 bed, 4 bath unless stated) | Answer (PKR) |
|---|---|
| Locality `DHA Defence` | 29,469,617 |
| Locality `dha defence` | **19,846,369** (33% lower) |
| Locality `zzzz qqq` | **19,846,369**, accepted with no warning |
| `Gulshan-e-Iqbal Town` (a Karachi name) in Lahore | 30,594,835, accepted |
| 3 marla | 20,797,124, **higher** than 5 marla at 18,523,355 |
| City Peshawar, or area 0 | rejected with 422 (correct) |

The first two rows are the most serious defect in the current application.

## 5. Database

No database is used (**verified**: no database package or connection code).

| Need | Database required? |
|---|---|
| Running the app today | No |
| Model training | No, CSV files are enough |
| Storing the model | No, Joblib is enough for one model on one machine |
| Prediction history, user accounts | Yes, if you add those features |
| Regularly updated listings or analytics over history | Helpful then; CSV is fine for occasional updates |

**Recommendation:** do not add a database for this academic project unless your
marking scheme asks for one. Spend the time on data and EDA.

## 6. Data freshness and 2026 accuracy

| Question | Answer |
|---|---|
| Newest date in the data | 18 July 2019 |
| Any 2025 or 2026 data? | **No** |
| Effect | Estimates are 2018-2019 asking levels, not current values |
| Can it predict 2026 prices? | **No.** Its 2026 error has never been measured |
| Get newer data? | **Yes**, this matters more than any model change |

**How large is the gap?** Not measured. As an indication only, a web search
summary of
[Global Property Guide](https://www.globalpropertyguide.com/asia/pakistan/price-history)
reported Karachi house prices up about 20% in the year to February 2026, based on
Zameen data. The page itself refused to load during this audit, so treat this as
**not verified**. Multiplying old estimates by an index would be an untested
approximation that differs by city and locality.

**Limits of old listing prices:** asking prices differ from sale prices; inflation
and interest rates have changed; new societies are absent; locality popularity
has shifted.

### Sources of newer data

| Source | Price type | What was checked | Note |
|---|---|---|---|
| [Kaggle: Zameen, top 10 cities](https://www.kaggle.com/datasets/saadaziz1985/zameencom-dataset-as-of-june-26-2023) | Asking | Page title only | The address says June 2023. Newer than yours, still old. Check columns and licence |
| [Kaggle: Zameen and Graana listings](https://www.kaggle.com/datasets/hassaanmustafavi/pakistan-real-estate-property-listings-dataset) | Asking | Page title only | Dates **not verified** |
| [Zameen price index](https://www.zameen.com/index/) | Asking, area averages | Search results showed area pages dated up to late 2026 | Good for comparison, not for training rows |
| [FBR valuation tables](https://www.fbr.gov.pk/valuation-immovable-properties/51147/131220) | Official valuation | Page lists 56 cities | From general knowledge these are for tax and are not market prices |
| [PBS price statistics](https://www.pbs.gov.pk/price-statistics/) | Index | No house price index found on the pages read | Construction material prices only |
| State Bank of Pakistan | | Site refused access | **Not verified** |

No public source of **actual transaction prices** was found. Any new data will
most likely be asking prices.

**Terms and licence:** Zameen's
[terms of use](https://www.zameen.com/terms.html) mention database rights, but the
clauses on automated access could not be read. Read them, or ask permission,
before collecting anything automatically.

### A realistic plan

1. Find a 2025-2026 dataset with a clear licence.
2. If none exists, record 200 to 300 current listings by hand (if the terms
   allow) and use them **only to test** the current model. This measures the real
   2026 error and is a strong academic result.
3. With enough new data (thousands of rows per major city), train on new data
   alone and also on old plus new, with a listing date or year feature, and
   compare on the newest rows held out.
4. **Combining datasets** helps only if units, columns and property types match
   and duplicates are removed. Mixing years without a date makes accuracy worse.
5. **Periodic updates** are possible, but need work first: `ml/clean.py` expects
   this file's format, the model file records no data fingerprint, and training
   overwrites the previous model.

## 7. Implementation status

| Component | Status | Evidence | Remaining work |
|---|---|---|---|
| Dataset | Partial | Four files inspected | Source and licence record; recent data |
| Data preprocessing | Done | `ml/clean.py`, `ml/preprocessing.py`, 8 cleaning tests | Generalise to new files |
| EDA | **Largely missing** | Text tables only; notebook not run | Charts and written findings |
| Feature engineering | Minimal | Rare-locality grouping | Date, locality features, experiments |
| Model training | Done | `ml/train.py`, 8 variants | Wider search |
| Model evaluation | Mostly done | Metrics reproduced; `docs/model_results.md` | Residual plots, time and locality splits |
| Model saving | Done locally | Joblib plus JSON metadata | Backup, versioning, data fingerprint |
| FastAPI backend | Done | `app/`, `/docs`, 29 tests | Logging, rate limit if deployed |
| Prediction API | Done, with a defect | Live 200, 422 and 503 behaviour | Locality matching and unknown-locality warning |
| React frontend | Done | 5 pages, build passes | Accessibility pass |
| Location suggestions | **Not started** | Free text box in `PredictionForm.tsx` | Endpoint and dropdown |
| Prediction results page | Done | `ResultsPage.tsx`, 9 tests | |
| Model performance dashboard | Basic | `AnalyticsPage.tsx`: R² and a MAE/RMSE chart | Model comparison, error by city, EDA charts |
| Database | Not used (not needed) | No database code | None |
| Testing | Partial | 29 backend, 9 frontend | Other pages, end-to-end, coverage |
| Documentation | Mostly done | README and 5 files in `docs/` | EDA write-up, final report, fix stale text |

### Test and build results (this audit)

| Check | Result |
|---|---|
| `pytest` | 29 passed |
| `npm test` | 9 passed, all for the results page |
| TypeScript check | passed |
| Production build | passed; main file 681 kB (over the 500 kB warning) |
| Lint | 1 warning in a generated shadcn file |
| `pip check` | no broken requirements |
| Test coverage percentage | **not measured** |
| Deployment | **none** (no Docker or hosting files) |

### Git

`origin` is a GitHub repository. Local `main` is at `9f8c7a1` (message `.`, the
results page), **one commit ahead** of GitHub (`64add49`). Data and model files
are correctly excluded, so GitHub alone cannot run predictions.

### Stale text in documents

- `docs/dataset.md` lists rare-locality grouping and log price as still to do.
  Both are done.
- `docs/dataset_inspection_report.md` says the app asks for floors and parking.
  It no longer does.
- `docs/architecture.md` still speaks of the dataset as unknown.

## 8. Progress estimate

Each item has a weight and a completion score. These are judgements; read the
totals as **plus or minus 5 points**.

**Machine learning: 62%**

| Item | Weight | Score |
|---|---|---|
| Dataset selected and documented (no confirmed licence, old) | 10 | 5 |
| Cleaning and preprocessing | 20 | 18 |
| EDA | 15 | 3.75 |
| Feature engineering and selection | 10 | 3 |
| Training and comparison | 15 | 15 |
| Tuning (small search) | 10 | 6 |
| Evaluation | 10 | 7.5 |
| Saving and reproducibility | 5 | 4 |
| Validity for 2026 prices | 5 | 0 |

**Backend: 75%**: endpoints 30/30, validation 15/15, errors 9/10, model loading
10/10, configuration and CORS 10/10, location suggestions 0/10, logging and
security 1/5, deployment 0/10.

**Frontend: 73%**: pages and navigation 20/20, form 18/20, results page 20/20,
dashboard 6/15, location suggestions 0/10, responsive and accessibility 7/10,
production readiness 2/5.

**Testing: 52%**: backend 36/40, frontend components 8.75/25, automated
end-to-end 0/15, manual browser checks 7/10, coverage and CI 0/10.

**Documentation: 71%**: setup guide 27/30, data 16/20, model results 18/20, EDA
2/10, architecture 8/10, final report and presentation 0/10.

**Overall: about 64%**

| Area | Weight | Completion | Points |
|---|---|---|---|
| Machine learning | 35 | 62% | 21.8 |
| Backend | 20 | 75% | 15.0 |
| Frontend | 20 | 73% | 14.6 |
| Testing | 10 | 52% | 5.2 |
| Documentation | 10 | 71% | 7.1 |
| Deployment and presentation | 5 | 0% | 0.0 |
| **Total** | 100 | | **63.7** |

A database is excluded because the project does not need one.

## 9. Roadmap

### Critical

1. **Fix locality matching:** ignore capitals and spaces, offer suggestions from
   the data, and warn when a locality is unknown or belongs to another city.
2. **State the age of the data everywhere estimates appear**, including your
   report. Do not present estimates as 2026 values.
3. **Do the EDA:** run the notebook, add the missing charts and write findings.
4. **Record the dataset source and licence** from your download page.
5. **Back up** the CSV and model, and push commit `9f8c7a1`.

### Important

6. Get 2025-2026 data, or at least a small hand-collected test set (section 6).
7. Add time-based and unseen-locality evaluation, and residual plots.
8. Try a wider hyperparameter search and locality-level features.
9. Make cleaning work for new files; record a data fingerprint with each model.
10. Fix the stale document text and use descriptive commit messages.

### Optional

11. Prediction ranges instead of one number.
12. Model comparison charts on the dashboard.
13. Docker and hosting; PostgreSQL only with user accounts or history.

### Final testing and presentation

14. Tests for the form and analytics page, one end-to-end test, coverage figure.
15. Test from a fresh clone on another computer, following only the README.
16. Prepare slides: problem, data and its age, cleaning, EDA, comparison, honest
    error figures, demo, limitations, future work.
17. Rehearse the demo with localities that are spelled exactly as in the data.

## How this was checked

- Ran `pytest`, `npm test`, `tsc`, a build to a temporary folder, lint and `pip check`.
- Read the data files, rebuilt the cleaned data in memory and compared it.
- Loaded the saved model, recalculated test and training scores, and sent requests
  through FastAPI's test client. A running server also answered `/api/health`.
- Searched the web and read public pages. Kaggle details, the State Bank site,
  Global Property Guide and part of Zameen's terms could not be read.
- Not checked: the frontend in a browser during this audit (checked in earlier
  work), accessibility, security testing, and performance under load.
