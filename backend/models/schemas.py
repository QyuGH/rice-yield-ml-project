from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    province: str
    season: str
    farm_area_ha: float = Field(ge=0)
    rice_variety: str
    irrigation: str
    rainfall_mm: float = Field(ge=0)
    avg_temp_c: float
    fertilizer_kg_per_ha: float | None = Field(default=None, ge=0)
    soil_ph: float | None = Field(default=None, ge=0, le=14)
    pest_damage_index: float = Field(ge=0, le=1)
    typhoons_in_season: int = Field(ge=0)
    farmer_experience_yrs: int = Field(ge=0)
    mechanized: int = Field(ge=0, le=1)


class TypicalRange(BaseModel):
    lower: float
    upper: float


class WarningItem(BaseModel):
    field: str
    message: str


class ExplanationItem(BaseModel):
    field: str
    effect: float


class PredictionResponse(BaseModel):
    estimate: float
    unit: str
    typical_range: TypicalRange
    average_farm_estimate: float
    warnings: list[WarningItem]
    explanation: list[ExplanationItem]
    summary: str