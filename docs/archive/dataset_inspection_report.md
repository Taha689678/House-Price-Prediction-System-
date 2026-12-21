# Dataset Inspection Report

> **Historical.** Inspection of the original 2018–2019 files. Statements about the application's fields are out of date.

Inspected on 2026-12-21. The three CSV files were only read; nothing was changed,
no records were generated and no model was trained.

## 1. Summary

| | House_Price_dataset.csv | For_EDA_dataset.csv | Cleaned_data_for_model.csv |
|---|---|---|---|
| Rows | 168,446 | 153,430 | 99,499 |
| Columns | 20 | 15 | 9 |
| Size | 47 MB | 20 MB | 6 MB |
| Role | Raw listings | Partly processed | Filtered for modelling |
| SHA-256 (first 16) | `e8bfded4402c77d5` | `a4b7409aa556273b` | `1c15f3e07c0df0bb` |

**The most important problem:** every file mixes **sale prices** and **monthly
rents** in the same `price` column. A rent of 50,000 and a sale of 15,000,000 are
different quantities. One model should not learn both.

**Target column:** `price` (no currency column; the values are consistent with
Pakistani rupees).

The web addresses in the raw file show the listings come from `zameen.com`, a
Pakistani property website. These are **asking prices**, not final sale prices.
Listings are dated 5 August 2018 to 18 July 2019.

## 2. Columns and data types

`text` means a string column; `int` a whole number; `float` a decimal number.
"Missing" counts truly empty cells.

### House_Price_dataset.csv

| Column | Type | Missing | Distinct values |
|---|---|---|---|
| property_id | int | 0 | 168,446 |
| location_id | int | 0 | 4,198 |
| page_url | text | 0 | 168,446 |
| property_type | text | 0 | 7 |
| price | int | 0 | 2,077 |
| location | text | 0 | 1,509 |
| city | text | 0 | 5 |
| province_name | text | 0 | 3 |
| latitude | float | 0 | 7,838 |
| longitude | float | 0 | 8,316 |
| baths | int | 0 | 16 |
| area | text (for example "4 Marla") | 0 | 344 |
| purpose | text | 0 | 2 |
| bedrooms | int | 0 | 23 |
| date_added | text (month-day-year) | 0 | 124 |
| agency | text | **44,071 (26%)** | 5,761 |
| agent | text | **44,072 (26%)** | 10,598 |
| Area Type | text (Marla / Kanal) | 0 | 2 |
| Area Size | float | 0 | 247 |
| Area Category | text | 0 | 22 |

### For_EDA_dataset.csv

| Column | Type | Missing |
|---|---|---|
| Unnamed: 0 | int (old row number) | 0 |
| property_type, location, city, province_name, purpose | text | 0 |
| price, baths, bedrooms | int | 0 |
| latitude, longitude, Area_in_Marla | float | 0 |
| date_added | text (year-month-day) | 0 |
| agency, agent | text | 0 (empty values were replaced by "Self") |

### Cleaned_data_for_model.csv

| Column | Type | Missing |
|---|---|---|
| Unnamed: 0 | int (old row number) | 0 |
| property_type, location, city, purpose | text | 0 |
| price, baths, bedrooms | int | 0 |
| Area_in_Marla | float | 0 |

## 3. Hidden missing values

"0 missing" does not mean the data is complete. A value of zero is often used
when the information was not entered.

| Hidden missing value (raw file) | Rows |
|---|---|
| `baths = 0` | 42,382 (25%) |
| `bedrooms = 0` | 22,704 (13%) |
| `bedrooms = 0` in a house, flat or portion | 22,115 |
| `price = 0` | 3 |
| area = 0 | 12 |

A house with zero bathrooms is not realistic, so these should be treated as
missing. `For_EDA` still holds 36,826 rows with zero baths and 18,879 with zero
bedrooms. (A `Room` listing may genuinely have zero bedrooms.)

## 4. Duplicate records

| Check | Duplicate rows |
|---|---|
| Raw, all columns | 0 (each row has its own ID and web address) |
| Raw, ignoring ID and web address | 15,011 |
| Raw, ignoring ID, web address, location ID, date, agency and agent | 53,705 |
| For_EDA, all columns except the old row number | 0 |
| For_EDA, sale rows, on model features + price | 40,741 of 110,247 |
| Cleaned, all columns except the old row number | **37,858** (largest group: 179 identical rows) |

The cleaned file has many repeats because it dropped the columns that told rows
apart. Some are the same property advertised again; others may be real,
separate units (for example identical flats in one project). The data cannot
prove which.

## 5. Invalid or inconsistent values (raw file unless stated)

| Problem | Rows | Example |
|---|---|---|
| Sale price below 500,000 | 114 | a house "for sale" at PKR 1 |
| Sale price above 500 million | 64 | highest: 2 billion |
| Monthly rent above 1 million | 206 | probably sales labelled as rent |
| Monthly rent below 5,000 | 11 | |
| Impossible room counts | 22 with more than 10 baths; 475 with more than 10 bedrooms | 403 bathrooms in a 5 Marla house |
| Area above 100 Marla | 579 | a flat of "800 Kanal" rented for 16,000 |
| Area below 1 Marla | 208 | |
| Coordinates outside Pakistan (latitude 23 to 37.5, longitude 60 to 78) | up to 9 latitude, 7 longitude | |
| Area text with a thousands separator | 7 | `area` says "4,450 Kanal" but `Area Size` says 4.0; `For_EDA` turned it into 80 Marla |
| Same place spelled differently (For_EDA) | 6 pairs | Gulshan-e-Iqbal / Gulshan-E-Iqbal, Gawal Mandi / Gawalmandi, Qasim Abad / Qasimabad, Shah Dara / Shahdara, Ahmad Abad / Ahmadabad, Circular Road / circular road |

Other points:

- 64 location names occur in more than one city (for example "Gulberg", "Cantt").
  Location must always be used together with city.
- "Bahria Town" (Lahore, Islamabad) and "Bahria Town Karachi / Rawalpindi" follow
  different naming styles.
- 215 rows have the location "Others".
- 804 of 1,509 locations have fewer than 10 listings, and 211 have only one.
- **Lahore has no rental listings at all** (41,427 sales, 0 rentals).

## 6. Outliers

An outlier is a value far from the rest. It may be an error or a real luxury
property, so each rule should be justified and not applied blindly.

For sales in `For_EDA`:

| Percentile | Price (PKR) |
|---|---|
| 1% | 1.83 million |
| 25% | 7.5 million |
| 50% (median) | 14 million |
| 75% | 27 million |
| 99% | about 188 million |
| maximum | 2 billion |

- The common "IQR rule" would mark sale prices above about 56 million as outliers.
- Using price per Marla on a log scale with the same rule, 3,999 sale rows and
  628 rent rows look unusual. This is a better check, because it allows large
  houses to be expensive.

## 7. How the three files are related

**Raw to For_EDA** (15,016 rows removed: 10,408 sales, 4,608 rentals)

- The old row number in `For_EDA` matches the row position in the raw file. Price,
  type, location, city, rooms, purpose and date match; coordinates differ only by
  computer rounding.
- `area` was converted to `Area_in_Marla` using **1 Kanal = 20 Marla** (correct
  except for the 7 comma rows above).
- Dates were reformatted correctly. Empty agency and agent became "Self".
- ID, web address, location ID and the three area helper columns were dropped.
- The exact rule used to remove rows is not documented.

**For_EDA to Cleaned** (53,931 rows removed, 35% of the data)

- No values were changed; rows and columns were only removed.
- Every removed row lies outside at least one of these ranges, so the file behaves
  as if it was filtered to: price 15,500 to 44,900,000; baths 1 to 7; bedrooms 0
  to 6; area up to 194 Marla.
- Removed columns: province, coordinates, date, agency, agent.

**Why this filtering is a problem**

- One price limit was applied to sales and rents together.
- 15,393 sales (14% of all sales) were removed only for being above 44.9 million.
  A model trained on this file **cannot predict expensive houses**.
- The loss is uneven: sale rows kept range from 43% (Faisalabad) to 68% (Lahore).
- It still contains zero area (10), zero bedrooms (294), sales under 500,000 (71),
  rents over 1 million (43) and many repeats. It is not fully clean.

## 8. Data leakage check

Leakage means the model sees information during training that it would not have
in real use, so test scores look better than they are.

| Check | Result |
|---|---|
| A column calculated from price | None found |
| Identical rows in both train and test | **Yes, a serious risk.** In a random 80/20 split, 47.9% of test rows have a twin (same features and price) in the training set |
| Outliers removed using the target before splitting | **Yes.** The test set was already made easier, because costly homes are gone |
| Old row number `Unnamed: 0` | Not a property feature. Must be dropped, or the model may learn the file order |
| Encoding or scaling done in advance | None found; values are still raw |

To avoid leakage: remove duplicates **before** splitting, do not use the test set
to choose cleaning limits, and never create a "price per Marla" input feature.

## 9. Useful features

| Feature | Use it? | Reason |
|---|---|---|
| city | Yes | large price differences between cities |
| location | Yes | very important; group rare names |
| property_type | Yes | |
| Area_in_Marla | Yes | usually the strongest size measure |
| bedrooms | Yes | treat 0 as missing |
| baths | Yes | treat 0 as missing |
| purpose | Filter, not a feature | keep "For Sale" only |
| latitude, longitude | Maybe | useful, but a website user will not know them |
| date_added | Only for checking | the period is short; useful for a time-based test |
| province_name | No | already decided by city |
| property_id, location_id, page_url, row number | No | identifiers |
| agency, agent | No | personal or business names, not a property of the house |
| Area Type, Area Size, Area Category, area | No | repeats of area |

**The current app asks for `floors`, `property_condition` and `parking_available`.
These do not exist in this dataset** and should be removed from the form and API,
and `area_marla` mapped to `Area_in_Marla`, in the next phase. No code was changed
in this inspection.

## 10. Suitability for the Pakistani market

- **Cities:** Karachi, Lahore, Islamabad, Rawalpindi and Faisalabad only. The model
  cannot be used for Peshawar, Quetta, Multan or other places.
- **Property types:** House, Flat, Upper Portion, Lower Portion, Room, Farm House,
  Penthouse. These are normal Pakistani categories. Room, Farm House and Penthouse
  have few rows.
- **Units:** Marla and Kanal are appropriate. The size of a Marla differs by region
  (about 225 or 272.25 square feet) and the files do not say which is meant.
- **Prices:** median asking price for a 5 Marla house (For_EDA):

| City | Sale (PKR) | Monthly rent (PKR) |
|---|---|---|
| Karachi | 13.5 million | 30,000 |
| Lahore | 11.2 million | no data |
| Islamabad | 9.0 million | 35,000 |
| Faisalabad | 9.0 million | 35,000 |
| Rawalpindi | 8.0 million | 28,000 |

These look plausible for 2018-2019, but they were **not checked against an
independent source**. They are far out of date for today's market.

## 11. Recommendations

### Which file for EDA?

**`For_EDA_dataset.csv`.** It has one numeric area unit, readable dates and still
keeps the expensive properties. Analyse sales and rentals separately. Keep the
raw file for reference and for checking doubtful rows.

### Which file for model training?

**None of them as they are.** `Cleaned_data_for_model.csv` is not recommended
because of the mixed target, the price cut and the repeats.

Instead, create a new training file from `For_EDA_dataset.csv` with a script, so
every step can be repeated and explained. Save it under `dataset/processed/` and
leave the originals untouched.

### Cleaning still required

1. Keep `purpose = "For Sale"` only.
2. Remove the row number, agency and agent columns.
3. Remove repeated listings before the train/test split.
4. Turn zero bedrooms, baths and area into missing values (decide `Room` separately).
5. Remove clearly impossible prices, areas and room counts, using written rules.
6. Fix or drop the 7 comma-area rows.
7. Standardise location spellings and combine city with location.
8. Group rare locations (inside the training pipeline, fitted on training data only).
9. Restrict or merge very small property types.
10. Consider predicting the logarithm of price, because prices are very uneven.

## 12. Risks and limitations

- **Old data:** 2018-2019 prices. The app must say estimates reflect that period.
- **Asking prices,** not actual sale prices.
- **Uneven dates:** 64% of listings are from June and July 2019.
- **Five cities only.**
- **Missing factors:** condition, age, floors, parking, corner plot and road width.
- **Unknown licence and collection method.** Find the download page and record its
  licence before using the data in your submission. Website data may have terms
  that limit reuse.
- **Personal information:** agent names are present. Do not publish these files or
  commit them to Git.
- **Unclear Marla definition.**
- **Undocumented processing:** the publisher's cleaning steps were inferred from
  the data, not read from their code.
