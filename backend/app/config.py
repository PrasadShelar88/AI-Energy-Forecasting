from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "models"
OUTPUTS_DIR = BASE_DIR / "outputs"

DATA_FILE = DATA_DIR / "energy.csv"
MODEL_FILE = MODELS_DIR / "energy_model.pkl"
METADATA_FILE = MODELS_DIR / "model_metadata.json"
METRICS_FILE = OUTPUTS_DIR / "metrics.json"
PREDICTIONS_FILE = OUTPUTS_DIR / "actual_vs_predicted.csv"
FORECAST_FILE = OUTPUTS_DIR / "future_forecast.csv"

DATETIME_COLUMN_CANDIDATES = ["Datetime", "datetime", "DateTime", "timestamp", "Timestamp"]
TARGET_COLUMN_CANDIDATES = ["Energy", "energy", "Consumption", "consumption", "Load", "load"]

RANDOM_STATE = 42
TEST_SIZE = 0.2
DEFAULT_FORECAST_STEPS = 24

for folder in [DATA_DIR, MODELS_DIR, OUTPUTS_DIR]:
    folder.mkdir(parents=True, exist_ok=True)
