import { apiRequest } from "@/services/apiClient";

const toSnakeCasePayload = (form) => ({
  province: form.province,
  season: form.season,
  farm_area_ha: Number(form.farmAreaHa),
  rice_variety: form.riceVariety,
  irrigation: form.irrigation,
  rainfall_mm: Number(form.rainfallMm),
  avg_temp_c: Number(form.avgTempC),
  fertilizer_kg_per_ha:
    form.fertilizerKgPerHa === "" || form.fertilizerKgPerHa === null
      ? null
      : Number(form.fertilizerKgPerHa),
  soil_ph:
    form.soilPh === "" || form.soilPh === null ? null : Number(form.soilPh),
  pest_damage_index: Number(form.pestDamageIndex),
  typhoons_in_season: Number(form.typhoonsInSeason),
  farmer_experience_yrs: Number(form.farmerExperienceYrs),
  mechanized: Number(form.mechanized),
});

const toCamelCasePrediction = (data) => ({
  estimate: data.estimate,
  unit: data.unit,
  typicalRange: {
    lower: data.typical_range.lower,
    upper: data.typical_range.upper,
  },
  averageFarmEstimate: data.average_farm_estimate,
  warnings: data.warnings || [],
  explanation: data.explanation || [],
  summary: data.summary || "",
});

export const fetchModelInfo = async () => {
  return await apiRequest("/model-info", { method: "GET" });
};

export const submitPrediction = async (formValues) => {
  const payload = toSnakeCasePayload(formValues);
  const data = await apiRequest("/predict", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toCamelCasePrediction(data);
};
