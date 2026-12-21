# Running and deploying

## Local demonstration (tested)

```powershell
.\start.ps1
```

This opens the API on port 8000 and the web app on port 5173.

## Online deployment (not done)

The project is **not deployed**. No hosting account or server was available.
These are the remaining manual steps.

1. **API.** Train and publish a model, then build the image from `backend/`:

   ```powershell
   docker build -t house-price-api backend
   ```

   ```powershell
   docker run -p 8000:8000 -e CORS_ORIGINS=https://your-web-address house-price-api
   ```

   The `Dockerfile` has **not been built or run**: Docker was not running.

2. **Web app.** Build it with the API's public address, then upload
   `frontend/dist` to any static host:

   ```powershell
   $env:VITE_API_BASE_URL = "https://your-api-address/api"; npm run build --prefix frontend
   ```

   Configure the host to serve `index.html` for unknown paths, so that
   `/analytics` works after a reload.

3. **Before going public:** add HTTPS and rate limiting (there is none), and
   reconsider the data licences in [dataset_sources.md](dataset_sources.md).
   The model was trained on data whose authors granted no licence.

## Files a server needs

| File | In Git? |
|---|---|
| `backend/app`, `backend/ml` | yes |
| `backend/saved_models/house_price_model.joblib` and `model_metadata.json` | **no**, copy them or retrain |
| datasets | **no**, not needed to serve predictions |
