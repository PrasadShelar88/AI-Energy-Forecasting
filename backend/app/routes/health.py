from fastapi import APIRouter
from app.schemas import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/", response_model=HealthResponse)
def root():
    return HealthResponse(
        status="ok",
        message="AI-Powered Energy Consumption Forecasting API is running"
    )


@router.get("/health", response_model=HealthResponse)
def health_check():
    return HealthResponse(
        status="healthy",
        message="Backend is working properly"
    )
