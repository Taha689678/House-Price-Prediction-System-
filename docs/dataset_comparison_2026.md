# Choosing the 2026 dataset

Searched on 21 December 2026: GitHub, Hugging Face, Kaggle (through web
search), Open Data Pakistan and general web search. Publication date alone was
not trusted: a dataset was treated as recent only when its own files or text
showed when the listings were collected.

## Candidates

| Candidate | Observed | Rows | Cities | Licence | Decision |
|---|---|---|---|---|---|
| [Ezio-06 snapshot](https://github.com/Ezio-06/Zameen-com-data-scraping) | 21–22 Oct 2026 | 49,498 | 4 (no Karachi) | none | **Selected (main)** |
| [mohsinali629](https://github.com/mohsinali629/pak-property-ai-predictor) | 21–27 Nov 2026 | 5,643 | Lahore, Karachi | none | **Selected for Karachi**; Lahore used to test |
| [nafee29](https://github.com/nafee29/zameen-house-price-prediction) | Dec 2026 | 748 | Islamabad | MIT (code) | Test only: too small to train on |
| [arhm01/zameen-price-map](https://github.com/arhm01/zameen-price-map) | 11 Nov 2026 | 124,521 reported | 4 | none | Publishes area averages only, not rows |
| [Hasnatkhan010](https://huggingface.co/datasets/Hasnatkhan010/zameen-com-scrape-data) | not stated | 500 | Islamabad | MIT | Too small |
| [TalhaHamdees](https://github.com/TalhaHamdees/pakistan-housing-eda) | Kaggle snapshot, date not stated | 10,659 | 11 | none | Date unknown |
| [Kaggle Zameen top 10 cities](https://www.kaggle.com/datasets/saadaziz1985/zameencom-dataset-as-of-june-26-2023) | June 2023 | about 92,800 (search result) | 10 | not verified | Older; needs a Kaggle account |
| [Kaggle Zameen and Graana](https://www.kaggle.com/datasets/hassaanmustafavi/pakistan-real-estate-property-listings-dataset) | not stated | not verified | | not verified | Dates and licence unknown |
| [Open Data Pakistan](https://opendata.com.pk/dataset/property-data-for-pakistan) | 2018–2019 files | about 168,000 | 5 | CC BY (as labelled) | Same age as the old data |

## Why the selected data is better

- **Fresh:** collected in October and November 2026, against 2018–2019 before.
- **Detailed:** locality and phase or block, area in one unit, rooms, type.
- **Checkable:** collection method is described; a second collector's listings
  give independent tests.

## Its weaknesses

- No licence.
- One snapshot each, not a price history.
- **Karachi is weak:** 1,330 houses after cleaning, no flats, one week.
- Lower Portion, Upper Portion and Room have almost no listings and are not offered.
- Faisalabad has houses only in useful numbers (744).
- Asking prices, one website.

## Coverage after cleaning

| City | House | Flat | Farm House | Penthouse |
|---|---|---|---|---|
| Lahore | 15,420 | 2,127 | 251 | 41 |
| Islamabad | 8,287 | 3,445 | 215 | 43 |
| Rawalpindi | 2,824 | 582 | 4 | 20 |
| Karachi | 1,330 | 0 | 0 | 0 |
| Faisalabad | 744 | 27 | 6 | 0 |

The application offers a city and type only when at least 50 training listings
exist. No other Pakistani city is covered.

## Historical and recent data together

The old and new data were not merged blindly. A combined model was tested as an
experiment; see [model_comparison_report.md](model_comparison_report.md).
