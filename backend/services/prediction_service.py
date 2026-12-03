from typing import Any
import numpy as np
import pandas as pd
from models.artifact_loader import artifact_store
from models.schemas import (
    ExplanationItem,
    PredictionRequest,
    PredictionResponse,
    TypicalRange,
    WarningItem,
)
from services.explanation_service import explain_prediction
from services.summary_service import generate_summary
from services.validation_service import validate_and_warn


def predict_yield(payload: PredictionRequest) -> PredictionResponse:
    warnings: list[WarningItem] = validate_and_warn(payload)

    row_data: dict[str, Any] = payload.model_dump()
    for key, value in row_data.items():
        if value is None:
            row_data[key] = np.nan

    input_df: pd.DataFrame = pd.DataFrame([row_data])
    raw_estimate: float = float(artifact_store.pipeline.predict(input_df)[0])
    explanation: list[ExplanationItem] = explain_prediction(input_df)

    metadata: dict[str, Any] = artifact_store.metadata
    test_metrics: dict[str, Any] = metadata["test_metrics"]
    lower_band: float = float(test_metrics["error_band_lower"])
    upper_band: float = float(test_metrics["error_band_upper"])
    avg_prediction: float = float(
        metadata["explanation_baseline"]["average_prediction"]
    )
    unit: str = str(metadata["model"]["target_unit"])

    estimate: float = max(round(raw_estimate, 2), 0.0)
    typical_range: TypicalRange = TypicalRange(
        lower=max(round(raw_estimate + lower_band, 2), 0.0),
        upper=max(round(raw_estimate + upper_band, 2), 0.0),
    )
    summary: str = generate_summary(
        estimate=estimate,
        unit=unit,
        typical_range=typical_range,
        explanation=explanation,
    )

    return PredictionResponse(
        estimate=estimate,
        unit=unit,
        typical_range=typical_range,
        average_farm_estimate=round(avg_prediction, 2),
        warnings=warnings,
        explanation=explanation,
        summary=summary,
    )