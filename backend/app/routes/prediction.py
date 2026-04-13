from fastapi import APIRouter, HTTPException

from app.schemas import (
    SinglePredictionRequest,
    SinglePredictionResponse,
    ForecastRequest,
    ForecastResponse,
    ForecastPoint,
)
from app.services.forecasting import build_feature_row, iterative_forecast
from app.services.model_registry import load_model

router = APIRouter(prefix="/predict", tags=["Prediction"])


@router.post("/single", response_model=SinglePredictionResponse)
def predict_single(payload: SinglePredictionRequest):
    model = load_model()
    if model is None:
        raise HTTPException(status_code=400, detail="Model is not trained yet. Train the model first.")

    lag_1 = payload.lag_1 if payload.lag_1 is not None else 100.0
    lag_24 = payload.lag_24 if payload.lag_24 is not None else 100.0
    rolling_mean_24 = payload.rolling_mean_24 if payload.rolling_mean_24 is not None else 100.0

    X_input = build_feature_row(
        hour=payload.hour,
        day=payload.day,
        month=payload.month,
        is_weekend=payload.is_weekend,
        lag_1=lag_1,
        lag_24=lag_24,
        rolling_mean_24=rolling_mean_24,
    )

    pred = float(model.predict(X_input)[0])

    return SinglePredictionResponse(
        predicted_energy=round(pred, 4),
        input_features={
            "hour": payload.hour,
            "day": payload.day,
            "month": payload.month,
            "is_weekend": payload.is_weekend,
            "lag_1": lag_1,
            "lag_24": lag_24,
            "rolling_mean_24": rolling_mean_24,
        },
    )


@router.post("/forecast", response_model=ForecastResponse)
def forecast_future(payload: ForecastRequest):
    model = load_model()
    if model is None:
        raise HTTPException(status_code=400, detail="Model is not trained yet. Train the model first.")

    forecast, saved_csv = iterative_forecast(
        model=model,
        steps=payload.steps,
        start_hour=payload.start_hour,
        start_day=payload.start_day,
        month=payload.month,
        base_load=payload.base_load,
    )

    return ForecastResponse(
        steps=payload.steps,
        forecast=[ForecastPoint(**item) for item in forecast],
        saved_csv=saved_csv,
    )
