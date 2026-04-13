from pathlib import Path
import joblib

from app.config import MODEL_FILE, METADATA_FILE
from app.utils import load_json


_cached_model = None


def save_model(model) -> None:
    MODEL_FILE.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_FILE)


def load_model():
    global _cached_model

    if _cached_model is not None:
        return _cached_model

    if not MODEL_FILE.exists():
        return None

    _cached_model = joblib.load(MODEL_FILE)
    return _cached_model


def get_model_metadata():
    return load_json(METADATA_FILE)


def model_exists() -> bool:
    return Path(MODEL_FILE).exists()
