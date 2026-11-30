from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from controllers.model_info_controller import router as model_info_router
from controllers.prediction_controller import router as prediction_router
from error_handlers import register_error_handlers
from models.artifact_loader import load_artifacts


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    load_artifacts(settings.ARTIFACTS_DIR)
    yield


app: FastAPI = FastAPI(
    title="Rice Yield Estimator API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_error_handlers(app)
app.include_router(prediction_router)
app.include_router(model_info_router)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}