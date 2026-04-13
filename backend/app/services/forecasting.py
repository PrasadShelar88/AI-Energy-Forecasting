import pandas as pd

from app.config import FORECAST_FILE
from app.services.feature_engineering import FEATURE_COLUMNS


def build_feature_row(
    hour: int,
    day: int,
    month: int,
    is_weekend: int,
    lag_1: float,
    lag_24: float,
    rolling_mean_24: float,
):
    return pd.DataFrame(
        [
            {
                "hour": hour,
                "day": day,
                "month": month,
                "is_weekend": is_weekend,
                "lag_1": lag_1,
                "lag_24": lag_24,
                "rolling_mean_24": rolling_mean_24,
            }
        ]
    )[FEATURE_COLUMNS]


def iterative_forecast(model, steps: int, start_hour: int, start_day: int, month: int, base_load: float):
    forecasts = []
    history = [base_load] * 24

    hour = start_hour
    day = start_day

    for step in range(1, steps + 1):
        is_weekend = 1 if day in [5, 6] else 0
        lag_1 = history[-1]
        lag_24 = history[-24] if len(history) >= 24 else history[-1]
        rolling_mean_24 = sum(history[-24:]) / min(len(history), 24)

        X_input = build_feature_row(
            hour=hour,
            day=day,
            month=month,
            is_weekend=is_weekend,
            lag_1=lag_1,
            lag_24=lag_24,
            rolling_mean_24=rolling_mean_24,
        )

        pred = float(model.predict(X_input)[0])
        history.append(pred)

        forecasts.append(
            {
                "step": step,
                "hour": hour,
                "day": day,
                "predicted_energy": round(pred, 4),
            }
        )

        hour += 1
        if hour > 23:
            hour = 0
            day = (day + 1) % 7

    df = pd.DataFrame(forecasts)
    df.to_csv(FORECAST_FILE, index=False)

    return forecasts, str(FORECAST_FILE)
