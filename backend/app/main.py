from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.health import router as health_router
from app.routes.training import router as training_router
from app.routes.prediction import router as prediction_router

app = FastAPI(
    title="AI-Powered Energy Consumption Forecasting API",
    version="1.0.0",
    description="Forecast energy consumption using machine learning on time-series energy data.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(training_router)
app.include_router(prediction_router)
