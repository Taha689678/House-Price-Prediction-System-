# Exploratory data analysis

Full code and outputs:
[01_data_exploration.ipynb](../backend/ml/notebooks/01_data_exploration.ipynb).
Data: 35,404 cleaned listings (asking prices). 1 crore = 10 million PKR.

## Overview

Bedrooms are missing in 5.2% of rows, bathrooms in 5.4%, and phase or block in
31.9%. No exact repeats remain. All but 11 listings were last posted in
September to November 2026; those 11 reach back to 2023.

## Price and area are very skewed

Median price 3.85 crore, mean 7.25 crore, maximum 200 crore. Median area 9
marla, maximum 400. This is why the models predict the logarithm of price.

![Price distribution](eda_figures/price_distribution.png)
![Area distribution](eda_figures/area_distribution.png)

## What is in the data

Lahore and Islamabad make up most rows. Houses are 81% and flats 17%.

![Cities](eda_figures/city_distribution.png)
![Types](eda_figures/property_type_distribution.png)

## Prices by city and type

| City | Listings | Median (crore) | Mean (crore) |
|---|---|---|---|
| Karachi | 1,330 | 7.00 | 12.50 |
| Islamabad | 12,000 | 4.25 | 9.08 |
| Lahore | 17,865 | 3.75 | 6.37 |
| Faisalabad | 778 | 2.80 | 4.46 |
| Rawalpindi | 3,431 | 2.65 | 4.01 |

City medians are not like for like: the mix of types and sizes differs. For a
similar 10 marla house the medians are Islamabad 5.50, Karachi 5.49,
Faisalabad 4.55, Rawalpindi 4.49 and Lahore 4.45 crore.

Median by type: Farm House 14.0, Penthouse 4.5, House 4.4, Flat 1.45 crore.

![City prices](eda_figures/median_price_by_city.png)
![Type prices](eda_figures/median_price_by_type.png)

## Area and rooms

Price rises steadily with area on a log scale, with a wide spread at each size.
Median house price rises from 0.94 crore (1 bedroom) to 17 crore (10 bedrooms),
mostly because more bedrooms go with bigger plots.

![Area](eda_figures/price_vs_area.png)
![Bedrooms](eda_figures/price_vs_bedrooms.png)
![Bathrooms](eda_figures/price_vs_bathrooms.png)

## Correlation

With log price: log area 0.87, bathrooms 0.70, bedrooms 0.69. Bedrooms and
bathrooms move together (0.85), so each adds little on its own.

![Correlation](eda_figures/correlation_heatmap.png)

## Locality matters

Price per marla (analysis only, never a model input) varies more than twofold
within a city: in Lahore from about 29 lakh (Al Haram Garden) to 68 lakh
(Gulberg) per marla for localities with 50 or more houses.

![Per marla by city](eda_figures/price_per_marla_by_city.png)
![Lahore](eda_figures/localities_lahore.png)
![Islamabad](eda_figures/localities_islamabad.png)
![Karachi](eda_figures/localities_karachi.png)
![Rawalpindi](eda_figures/localities_rawalpindi.png)

## Outliers

552 listings (1.6%) are far outside the usual log price range, 321 of them in
Islamabad. They were kept where price and area agree.

![Outliers](eda_figures/outliers_by_city.png)

## Then and now

Median **house** asking price per marla (225 sq ft), PKR lakh:

| City | 2018–2019 | 2026 | Times |
|---|---|---|---|
| Faisalabad | 18 | 46 | 2.64 |
| Islamabad | 24 | 58 | 2.44 |
| Rawalpindi | 16 | 40 | 2.42 |
| Lahore | 20 | 45 | 2.20 |
| Karachi | 30 | 65 | 2.15 |

These compare two sets of adverts, not an official index.

![Then and now](eda_figures/historical_vs_2026.png)
