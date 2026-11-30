from typing import Any
import pandas as pd
from exceptions import AppError
from models.artifact_loader import artifact_store
from models.schemas import ExplanationItem

CATEGORICAL_PREFIXES: tuple[str, ...] = (
    "province",
    "season",
    "rice_variety",
    "irrigation",
)


def map_encoded_feature(feature_name: str) -> str:
    if feature_name.startswith("curved__soil_ph"):
        return "soil_ph"
    if feature_name.startswith("curved__avg_temp_c"):
        return "avg_temp_c"
    if feature_name.startswith("numeric__"):
        return feature_name.removeprefix("numeric__")
    if feature_name.startswith("categorical__"):
        remainder: str = feature_name.removeprefix("categorical__")
        for prefix in CATEGORICAL_PREFIXES:
            if remainder.startswith(f"{prefix}_"):
                return prefix
    raise AppError(f"Unknown encoded feature name: {feature_name}.")


def explain_prediction(input_df: pd.DataFrame) -> list[ExplanationItem]:
    pipeline: Any = artifact_store.pipeline
    preprocessor: Any = pipeline.named_steps["preprocess"]
    model: Any = pipeline.named_steps["model"]

    baseline: dict[str, Any] = artifact_store.metadata["explanation_baseline"]
    expected_names: list[str] = baseline["encoded_feature_names"]
    actual_names: list[str] = list(preprocessor.get_feature_names_out())

    if actual_names != expected_names:
        raise AppError("Encoded feature names do not match model metadata.")

    encoded_values: Any = preprocessor.transform(input_df)[0]
    coefs: Any = model.coef_
    means: list[float] = baseline["encoded_feature_means"]

    input_effects: dict[str, float] = {}
    for idx, feature_name in enumerate(expected_names):
        effect: float = float(coefs[idx]) * (
            float(encoded_values[idx]) - float(means[idx])
        )
        if feature_name == "curved__soil_ph avg_temp_c":
            half_effect: float = effect / 2.0
            input_effects["soil_ph"] = (
                input_effects.get("soil_ph", 0.0) + half_effect
            )
            input_effects["avg_temp_c"] = (
                input_effects.get("avg_temp_c", 0.0) + half_effect
            )
        else:
            original_field: str = map_encoded_feature(feature_name)
            input_effects[original_field] = (
                input_effects.get(original_field, 0.0) + effect
            )

    sorted_effects: list[tuple[str, float]] = sorted(
        input_effects.items(),
        key=lambda item: abs(item[1]),
        reverse=True,
    )

    return [
        ExplanationItem(field=field, effect=round(effect, 2))
        for field, effect in sorted_effects[:5]
    ]