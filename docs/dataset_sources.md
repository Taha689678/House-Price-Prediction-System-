# Dataset source register

All files were downloaded on **21 December 2026**. None records actual sale
prices: every price is an **asking price** from a Zameen.com listing.

## Licences: read this first

The two files used for training have **no licence**. That means their authors
have not given permission to copy or share them. They are kept on your computer
for academic study and are **excluded from Git**. Do not upload or redistribute
them. The listings themselves come from Zameen.com, whose terms also apply.
Ask your supervisor whether this is acceptable, and consider asking the authors
for permission.

This project did **not** scrape Zameen.com. One author reports that Zameen has
since started blocking automated clients, and we did not try to get around that.

## Used for training

### S1. Snapshot of 21–22 October 2026

| Item | Value |
|---|---|
| Source | GitHub user Ezio-06, "Zameen-com-data-scraping" |
| URL | https://github.com/Ezio-06/Zameen-com-data-scraping |
| File | `dataset/external/ezio06_zameen_2026_10/zameen_public.db` (SQLite) |
| SHA-256 | `0d8a4e3b6372a122…` |
| Records | 49,498 |
| Observed | collected 21–22 October 2026 (listing dates reach back to 2023) |
| Licence | **none stated** |
| Cities | Lahore 28,188; Islamabad 15,560; Rawalpindi 4,844; Faisalabad 906 |
| Columns used | city, area_name, subarea_name, type, area_marla, rooms, baths, price, updated_at |
| Method (author's statement) | every home for sale, one request every 6 seconds, no names or phone numbers |
| In training | **Yes** |

### S2. Snapshot of 21–27 November 2026

| Item | Value |
|---|---|
| Source | GitHub user mohsinali629, "pak-property-ai-predictor" |
| URL | https://github.com/mohsinali629/pak-property-ai-predictor |
| File | `dataset/external/mohsinali629_zameen_2026_11/property_dataset_lahore_karachi.csv` |
| SHA-256 | `32c9186168d3af47…` |
| Records | 5,643 (Lahore and Karachi, sale and rent, houses) |
| Observed | 21–27 November 2026 |
| Licence | **none stated** |
| Columns used | city, location, size, beds, baths, price_pkr, purpose, scraped_at |
| Cleaning note | the file's `size_marla` assumes 272.25 sq ft; area is recomputed with 225 |
| In training | **Karachi sale rows only** (1,538). Lahore sale rows are used only for testing |

## Used only for testing

### S3. Islamabad houses, December 2026

| Item | Value |
|---|---|
| Source | GitHub user nafee29, "zameen-house-price-prediction" |
| URL | https://github.com/nafee29/zameen-house-price-prediction |
| File | `dataset/external/nafee29_islamabad/zameen_islamabad_houses.csv` |
| Records | 748 |
| Observed | 2–19 December 2026 |
| Licence | repository has an MIT licence file; it may not cover the listing content |

## Downloaded but not used

### S4. Hugging Face, Hasnatkhan010/zameen-com-scrape-data

https://huggingface.co/datasets/Hasnatkhan010/zameen-com-scrape-data — 500
Islamabad rows, card says MIT. Too small and prices and areas are free text.

## Checked again on 22 December 2026

No newer dataset with clear permission was found, so the training data is
unchanged. Pages were read; none of these files was downloaded or tested.

| Candidate | Licence as stated | Period | Why not used |
|---|---|---|---|
| [Open Data Pakistan](https://opendata.com.pk/dataset/property-data-for-pakistan) | CC BY | appears to be the 2018–2019 Zameen file | old; adding 2018–2019 data did not help |
| [Zenodo 17476038](https://zenodo.org/records/17476038), Touseef Tahir | CC BY 4.0 | 2020–2024, Lahore only, about 50,000 | older than the training data and one city |
| Kaggle Zameen uploads | various, not verified | mostly 2018–2023 | old; download needs an account |

The licence shown by an uploader does not prove the listing site allows reuse.
Zameen's [terms page](https://www.zameen.com/terms.html) was only partly readable;
nothing in the text read grants reuse.

## Historical data (kept unchanged)

| File | Rows | Dates | Note |
|---|---|---|---|
| `dataset/raw/For_EDA_dataset.csv` | 153,430 | Aug 2018 – Jul 2019 | provided with the project; licence not verified |
| `dataset/processed/house_sales_clean.csv` | 69,209 | same | built by `python -m ml.clean` |

## Rebuilding the training file

Download S1 and S2 into the folders above, then from `backend/`:

```powershell
.\.venv\Scripts\python.exe -m ml.sources
```

The output is `dataset/processed/listings_2026.csv`. The model records its
SHA-256 so you can tell which data produced it.
