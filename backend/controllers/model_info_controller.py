from typing import Any
from fastapi import APIRouter
from models.artifact_loader import artifact_store

router: APIRouter = APIRouter()

PUBLIC_SECTIONS: tuple[str, ...] = (
    "model",
    "inputs",
    "cross_validation_metrics",
    "test_metrics",
    "feature_importance",
)


@router.get("/model-info")
async def get_model_info() -> dict[str, Any]:
    metadata: dict[str, Any] = artifact_store.metadata
    return {
        section: metadata[section]
        for section in PUBLIC_SECTIONS
        if section in metadata
    }