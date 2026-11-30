from typing import Any
from exceptions import InputValidationError
from models.artifact_loader import artifact_store
from models.schemas import PredictionRequest, WarningItem

FIELD_LABELS: dict[str, str] = {
    "fertilizer_kg_per_ha": "Fertilizer",
    "soil_ph": "Soil pH",
}


def validate_and_warn(payload: PredictionRequest) -> list[WarningItem]:
    inputs_meta: dict[str, Any] = artifact_store.metadata["inputs"]
    data: dict[str, Any] = payload.model_dump()
    errors: list[dict[str, str]] = []
    warnings: list[WarningItem] = []

    for field_name, rules in inputs_meta.items():
        value: Any = data.get(field_name)
        field_type: str = rules["type"]

        if field_type == "categorical":
            allowed: list[str] = rules["allowed_values"]
            if value not in allowed:
                options: str = ", ".join(allowed)
                errors.append(
                    {
                        "field": field_name,
                        "message": f"Must be one of: {options}.",
                    }
                )
            continue

        if value is None:
            label: str = FIELD_LABELS.get(field_name, field_name)
            warnings.append(
                WarningItem(
                    field=field_name,
                    message=f"{label} was not provided, so a typical value was used.",
                )
            )
            continue

        if field_type in ("decimal", "integer"):
            min_val: float = float(rules["min"])
            max_val: float = float(rules["max"])
            if value < min_val or value > max_val:
                warnings.append(
                    WarningItem(
                        field=field_name,
                        message=(
                            f"Value is outside the training range "
                            f"({min_val} to {max_val})."
                        ),
                    )
                )

    if errors:
        raise InputValidationError(
            message="Please check your input values.",
            details=errors,
        )

    return warnings