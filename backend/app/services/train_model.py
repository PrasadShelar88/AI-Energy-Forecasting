from datetime import datetime
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPRegressor

from app.config import (
    RANDOM_STATE,
    TEST_SIZE,
    METADATA_FILE,
    METRICS_FILE,
    PREDICTIONS_FILE,
)
from app.services.feature_engineering import FEATURE_COLUMNS
from app.services.model_registry import save_model
from app.utils import save_json


def train_energy_model(feature_df: pd.DataFrame):
    X = feature_df[FEATURE_COLUMNS]
    y = feature_df["Energy"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE
    )

    model = MLPRegressor(
        hidden_layer_sizes=(64, 64),
        activation="relu",
        solver="adam",
        max_iter=500,
        random_state=RANDOM_STATE,
        early_stopping=True,
        validation_fraction=0.1,
    )

    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    mae = float(mean_absolute_error(y_test, predictions))
    rmse = float(mean_squared_error(y_test, predictions) ** 0.5)
    r2 = float(r2_score(y_test, predictions))

    metrics = {
        "mae": round(mae, 4),
        "rmse": round(rmse, 4),
        "r2": round(r2, 4),
    }

    save_model(model)

    metadata = {
        "model_type": "MLPRegressor",
        "feature_columns": FEATURE_COLUMNS,
        "metrics": metrics,
        "trained_at": datetime.utcnow().isoformat() + "Z",
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
    }

    save_json(METADATA_FILE, metadata)
    save_json(METRICS_FILE, metrics)

    comparison_df = pd.DataFrame(
        {
            "actual": y_test.reset_index(drop=True),
            "predicted": predictions,
        }
    )
    comparison_df.to_csv(PREDICTIONS_FILE, index=False)

    return model, metadata
