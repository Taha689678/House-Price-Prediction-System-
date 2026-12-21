# API image. NOT YET TESTED: see docs/deployment.md.
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
COPY ml ./ml
# Train first: the image includes the published model from this computer.
COPY saved_models/house_price_model.joblib saved_models/model_metadata.json ./saved_models/
RUN useradd --create-home api
USER api
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
