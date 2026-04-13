from typing import List, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    message: str


class TrainResponse(BaseModel):
    status: str
    message: str
    model_type: str
    metrics: dict
    feature_columns: List[str]
    train_rows: int
    test_rows: int
    saved_model_path: str


class ModelInfoResponse(BaseModel):
    model_loaded: bool
    model_exists_on_disk: bool
    model_type: Optional[str] = None
    feature_columns: List[str] = []
    metrics: dict = {}
    trained_at: Optional[str] = None


class SinglePredictionRequest(BaseModel):
    hour: int = Field(..., ge=0, le=23)
    day: int = Field(..., ge=0, le=6)
    month: Optional[int] = Field(default=1, ge=1, le=12)
    is_weekend: Optional[int] = Field(default=0, ge=0, le=1)
    lag_1: Optional[float] = None
    lag_24: Optional[float] = None
    rolling_mean_24: Optional[float] = None


class SinglePredictionResponse(BaseModel):
    predicted_energy: float
    input_features: dict


class ForecastRequest(BaseModel):
    steps: int = Field(default=24, ge=1, le=168)
    start_hour: int = Field(default=0, ge=0, le=23)
    start_day: int = Field(default=0, ge=0, le=6)
    month: int = Field(default=1, ge=1, le=12)
    base_load: float = Field(default=100.0, gt=0)


class ForecastPoint(BaseModel):
    step: int
    hour: int
    day: int
    predicted_energy: float


class ForecastResponse(BaseModel):
    steps: int
    forecast: List[ForecastPoint]
    saved_csv: str
