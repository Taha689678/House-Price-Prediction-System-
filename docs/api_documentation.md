# API documentation

Base address: `http://localhost:8000/api`. Interactive page:
`http://localhost:8000/docs`. There is no login.

## GET /health

```json
{ "status": "ok", "service": "House Price Prediction API", "model_available": true }
```

## GET /localities?city=Lahore

The localities the model has seen, and the property types it can price there.

```json
{
  "city": "Lahore",
  "property_types": ["Farm House", "Flat", "House"],
  "localities": [
    { "name": "DHA Defence", "listings": 0, "sublocations": ["DHA Phase 6"] }
  ]
}
```

(Shortened; numbers depend on the trained model.) Errors: 422 unknown city, 503 no model.

## POST /predict

| Field | Rule |
|---|---|
| `city` | Faisalabad, Islamabad, Karachi, Lahore or Rawalpindi |
| `location` | a locality of that city; capitals, spaces and punctuation are ignored |
| `sublocation` | optional phase or block of that locality |
| `property_type` | must be offered for that city |
| `area_marla` | 1 to 400, and within the range seen for the type (1 marla = 225 sq ft) |
| `bedrooms`, `bathrooms` | 1 to 12; at most 2 bedrooms per marla |

Unknown fields are rejected.

```json
{ "city": "Lahore", "location": "DHA Defence", "property_type": "House",
  "area_marla": 10, "bedrooms": 4, "bathrooms": 4 }
```

The answer contains:

| Field | Meaning |
|---|---|
| `predicted_price` | estimated asking price, PKR |
| `price_low`, `price_high` | range for that city that held about 8 in 10 test listings |
| `model_name`, `model_version` | which model answered |
| `city`, `location`, `sublocation` | the place in its stored spelling |
| `locality_listings` | training listings from that locality |
| `typical_percent_error` | median test error for that city |
| `data_first_date`, `data_last_date` | listing dates of the data |
| `warnings` | limitations to show the user, including unusual sizes and thinly covered places |

The range is not a confidence level for your particular property.

## GET /model-info

Model name and version, training date, metrics, baseline, model comparison,
feature importance, harder tests, experiments, dataset figures and supported
city and type pairs. Returns `"available": false` with a reason when no usable
model exists.

## Errors

| Code | When | Body |
|---|---|---|
| 422 | value outside the fixed rules | `detail` is a list of field errors |
| 422 | unknown or wrong-city locality, unsupported type, unusable size, unusable estimate | `detail` is a sentence; `suggestions` may list close names |
| 503 | model missing, unreadable or from an older layout | `detail` says to train |
