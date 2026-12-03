import { useState } from "react";
import { submitPrediction } from "@/services/yieldService";

const SNAKE_TO_CAMEL = {
  province: "province",
  season: "season",
  farm_area_ha: "farmAreaHa",
  rice_variety: "riceVariety",
  irrigation: "irrigation",
  rainfall_mm: "rainfallMm",
  avg_temp_c: "avgTempC",
  fertilizer_kg_per_ha: "fertilizerKgPerHa",
  soil_ph: "soilPh",
  pest_damage_index: "pestDamageIndex",
  typhoons_in_season: "typhoonsInSeason",
  farmer_experience_yrs: "farmerExperienceYrs",
  mechanized: "mechanized",
};

export const usePrediction = () => {
  const [prediction, setPrediction] = useState(null);
  const [submittedValues, setSubmittedValues] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const predict = async (formValues) => {
    setIsLoading(true);
    setError("");
    setFieldErrors({});
    setSubmittedValues(formValues);
    try {
      const result = await submitPrediction(formValues);
      setPrediction(result);
    } catch (err) {
      if (Array.isArray(err.details) && err.details.length > 0) {
        const mapped = {};
        for (const item of err.details) {
          const camelKey = SNAKE_TO_CAMEL[item.field] || item.field;
          mapped[camelKey] = item.message;
        }
        setFieldErrors(mapped);
      }
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setPrediction(null);
    setSubmittedValues(null);
    setError("");
    setFieldErrors({});
  };

  return {
    prediction,
    submittedValues,
    isLoading,
    error,
    fieldErrors,
    predict,
    reset,
  };
};
