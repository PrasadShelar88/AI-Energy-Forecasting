from fastapi import APIRouter, HTTPException

from app.config import DATA_FILE
from app.schemas import TrainResponse, ModelInfoResponse
from app.services.data_loader import load_energy_data
from app.services.preprocessing import preprocess_energy_data
from app.services.feature_engineering import create_features
from app.services.train_model import train_energy_model
from app.services.model_registry import model_exists, get_model_metadata, load_model

router = APIRouter(prefix="/model", tags=["Training"])


@router.post("/train", response_model=TrainResponse)
def train_model_route():
    try:
        raw_df = load_energy_data(DATA_FILE)
        clean_df = preprocess_energy_data(raw_df)
        feature_df = create_features(clean_df)

        _, metadata = train_energy_model(feature_df)

        return TrainResponse(
            status="success",
            message="Model trained and saved successfully",
            model_type=metadata["model_type"],
            metrics=metadata["metrics"],
            feature_columns=metadata["feature_columns"],
            train_rows=metadata["train_rows"],
            test_rows=metadata["test_rows"],
            saved_model_path="models/energy_model.pkl",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/info", response_model=ModelInfoResponse)
def model_info():
    metadata = get_model_metadata()
    loaded_model = load_model()

    return ModelInfoResponse(
        model_loaded=loaded_model is not None,
        model_exists_on_disk=model_exists(),
        model_type=metadata.get("model_type") if metadata else None,
        feature_columns=metadata.get("feature_columns", []) if metadata else [],
        metrics=metadata.get("metrics", {}) if metadata else {},
        trained_at=metadata.get("trained_at") if metadata else None,
    )
