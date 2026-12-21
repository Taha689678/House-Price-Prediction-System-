# House Price Prediction System

An end-to-end Machine Learning web application for estimating house prices in
Pakistan. This is an academic Data Science project.

**Current status:** a Gradient Boosting model is trained (test R² 0.836, typical
error 20%) and serves predictions. The model file is not committed, so train it
once after cloning. Results: [docs/model_results.md](docs/model_results.md).

## Technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide, React Router, Axios, TanStack Query, React Hook Form, Zod, Recharts, Framer Motion
- **Backend:** Python 3.12, FastAPI, Uvicorn, Pydantic
- **Machine Learning:** Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn, Jupyter, Joblib

## Project structure

```
backend/
  app/            FastAPI app (api/routes, core, schemas, services)
  ml/             data loading, preprocessing, models, training, evaluation, notebooks
  saved_models/   trained pipeline (not committed)
  tests/
dataset/          raw/ and processed/ CSV files (not committed)
docs/             dataset requirements and architecture notes
frontend/src/     components, pages, layouts, services, hooks, types, utils
```

## Installation

Requires Python 3.12, Node.js 24 and Git. Commands are for Windows PowerShell,
run from the project root.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..\frontend
npm install
```

Optional configuration: copy `.env.example` to `.env` in `backend/` or `frontend/`.

## Run the backend

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

API documentation: http://localhost:8000/docs

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Is the API running? |
| POST | `/api/predict` | Predict a price (503 until a model exists, 422 for values it cannot estimate) |
| GET | `/api/model-info` | Trained model details and metrics |

## Run the frontend

```powershell
cd frontend
npm run dev
```

Open http://localhost:5173

## Tests and checks

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest
```

```powershell
cd frontend
npm test
npm run build
npm run lint
```

## Machine Learning training

1. Put `For_EDA_dataset.csv` in `dataset/raw/` (see [docs/dataset.md](docs/dataset.md)).
2. Build the training file (from `backend/`): `.\.venv\Scripts\python.exe -m ml.clean`
3. Explore it: `.\.venv\Scripts\python.exe -m notebook ml\notebooks`
4. Train, compare and save the best model: `.\.venv\Scripts\python.exe -m ml.train`

Restart the backend after training so it loads the new model.

## Roadmap

- [x] Phase 1: project structure
- [x] Phase 2: frontend and backend environments
- [x] Phase 3: initial pages and endpoints
- [x] Phase 4: dataset selection and exploration
- [x] Phase 5: preprocessing and model training
- [x] Phase 6: evaluation and hyperparameter tuning
- [x] Phase 7: connect the trained model to FastAPI
- [ ] Phase 8: finish the React and FastAPI integration (location suggestions)
- [ ] Phase 9: testing and deployment (Docker optional)

Later: PostgreSQL for user accounts and prediction history.
