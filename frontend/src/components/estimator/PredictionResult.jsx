import {
  ArrowCounterClockwise,
  ChartBar,
  CheckCircle,
  CircleNotch,
  ClipboardText,
  Scales,
  Warning,
} from "@phosphor-icons/react";

const FIELD_LABELS = {
  province: "Province",
  season: "Season",
  farm_area_ha: "Farm Area",
  rice_variety: "Rice Variety",
  irrigation: "Irrigation",
  rainfall_mm: "Rainfall",
  avg_temp_c: "Average Temperature",
  fertilizer_kg_per_ha: "Fertilizer",
  soil_ph: "Soil pH",
  pest_damage_index: "Pest Damage Index",
  typhoons_in_season: "Typhoons in Season",
  farmer_experience_yrs: "Farmer Experience",
  mechanized: "Mechanized",
};

const formatInputSummary = (values) => {
  if (!values) {
    return [];
  }
  return [
    { label: "Province", value: values.province },
    { label: "Season", value: values.season },
    { label: "Farm Area", value: `${values.farmAreaHa} ha` },
    { label: "Rice Variety", value: values.riceVariety },
    { label: "Irrigation", value: values.irrigation },
    {
      label: "Mechanized",
      value: Number(values.mechanized) === 1 ? "Yes" : "No",
    },
    { label: "Rainfall", value: `${values.rainfallMm} mm` },
    { label: "Temperature", value: `${values.avgTempC} °C` },
    {
      label: "Fertilizer",
      value:
        values.fertilizerKgPerHa === "" || values.fertilizerKgPerHa === null
          ? "Typical value"
          : `${values.fertilizerKgPerHa} kg/ha`,
    },
    {
      label: "Soil pH",
      value:
        values.soilPh === "" || values.soilPh === null
          ? "Typical value"
          : values.soilPh,
    },
    { label: "Pest Damage", value: values.pestDamageIndex },
    { label: "Typhoons", value: values.typhoonsInSeason },
    { label: "Experience", value: `${values.farmerExperienceYrs} yrs` },
  ];
};

export const PredictionResult = ({
  prediction,
  submittedValues,
  isLoading,
  onReset,
}) => {
  if (isLoading) {
    return (
      <div className="bg-surface-card border border-border-default rounded-xl p-5 sm:p-6 space-y-6 animate-fade-up">
        <div className="flex items-center gap-2.5 text-sm font-medium text-text-primary">
          <CircleNotch size={18} className="text-brand animate-spin" />
          <span>Calculating your yield estimate...</span>
        </div>

        <div className="bg-surface-muted rounded-xl p-5 space-y-3 animate-pulse">
          <div className="h-3 w-24 bg-border-default rounded" />
          <div className="h-9 w-36 bg-border-default rounded" />
          <div className="h-3 w-48 bg-border-default rounded" />
        </div>

        <div className="space-y-3 animate-pulse">
          <div className="h-3 w-32 bg-surface-muted rounded" />
          <div className="h-2 w-full bg-surface-muted rounded-full" />
          <div className="h-2 w-4/5 bg-surface-muted rounded-full" />
          <div className="h-2 w-3/5 bg-surface-muted rounded-full" />
        </div>
      </div>
    );
  }

  if (!prediction) {
    return null;
  }

  const maxYieldBar = Math.max(
    prediction.estimate,
    prediction.averageFarmEstimate,
    1,
  );
  const estimateWidth = Math.round((prediction.estimate / maxYieldBar) * 100);
  const averageWidth = Math.round(
    (prediction.averageFarmEstimate / maxYieldBar) * 100,
  );

  const maxEffect = Math.max(
    ...prediction.explanation.map((item) => Math.abs(item.effect)),
    0.01,
  );

  const inputSummary = formatInputSummary(submittedValues);

  return (
    <div className="bg-surface-card border border-border-default rounded-xl p-5 sm:p-6 space-y-6 animate-fade-up">
      <div className="flex items-center justify-between border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Prediction result
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Based on your farm conditions
          </p>
        </div>
        <CheckCircle size={22} className="text-brand shrink-0" />
      </div>

      <div className="bg-positive-soft rounded-xl p-5 space-y-3">
        <p className="text-xs font-medium text-brand">Estimated yield</p>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold text-text-primary tabular-nums">
            {prediction.estimate.toFixed(2)}
          </span>
          <span className="text-sm text-text-secondary">{prediction.unit}</span>
        </div>

        <div className="border-t border-brand/15 pt-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">
            Typical range
          </p>
          <p className="text-sm font-medium text-text-primary tabular-nums mt-0.5">
            {prediction.typicalRange.lower.toFixed(2)} to{" "}
            {prediction.typicalRange.upper.toFixed(2)} {prediction.unit}
          </p>
        </div>
      </div>

      {prediction.warnings.length > 0 && (
        <div className="bg-warning-soft border border-warning-border rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-warning">
            <Warning size={16} className="shrink-0" />
            <span>Notes about your inputs</span>
          </div>
          <ul className="space-y-1 text-xs text-warning">
            {prediction.warnings.map((item, idx) => (
              <li key={`${item.field}-${idx}`}>
                {FIELD_LABELS[item.field] || item.field}: {item.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <Scales size={16} className="text-brand" />
          <span>Average farm comparison</span>
        </div>

        <div className="space-y-2.5">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-text-primary font-medium">
                Your estimate
              </span>
              <span className="text-text-primary font-medium tabular-nums">
                {prediction.estimate.toFixed(2)}
              </span>
            </div>
            <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-500 ease-out"
                style={{ width: `${estimateWidth}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-text-secondary">Average training farm</span>
              <span className="text-text-secondary tabular-nums">
                {prediction.averageFarmEstimate.toFixed(2)}
              </span>
            </div>
            <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-text-muted rounded-full transition-all duration-500 ease-out"
                style={{ width: `${averageWidth}%` }}
              />
            </div>
          </div>
        </div>

        <p className="text-[11px] text-text-secondary">
          Values shown in {prediction.unit}.
        </p>
      </div>

      {prediction.summary && (
        <div className="border-t border-border-subtle pt-5 space-y-1.5">
          <h3 className="text-sm font-medium text-text-primary">
            What this means
          </h3>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            {prediction.summary}
          </p>
        </div>
      )}

      <div className="border-t border-border-subtle pt-5 space-y-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
            <ChartBar size={16} className="text-brand" />
            <span>Top 5 factors</span>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            Longer bars show a stronger influence on this estimate.
          </p>
        </div>

        <div className="space-y-3">
          {prediction.explanation.map((item) => {
            const isPositive = item.effect >= 0;
            const widthPercent = Math.max(
              Math.round((Math.abs(item.effect) / maxEffect) * 100),
              8,
            );
            return (
              <div key={item.field}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-text-primary">
                    {FIELD_LABELS[item.field] || item.field}
                  </span>
                  <span
                    className={isPositive ? "text-positive" : "text-warning"}
                  >
                    {isPositive ? "Helped yield" : "Lowered yield"}
                  </span>
                </div>
                <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      isPositive ? "bg-positive" : "bg-warning"
                    }`}
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {inputSummary.length > 0 && (
        <div className="border-t border-border-subtle pt-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
            <ClipboardText size={16} className="text-brand" />
            <span>Your farm inputs</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-surface-muted rounded-xl p-4">
            {inputSummary.map((item) => (
              <div key={item.label}>
                <p className="text-[11px] text-text-secondary">{item.label}</p>
                <p className="text-xs font-medium text-text-primary mt-0.5">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-border-subtle pt-4">
        <button
          type="button"
          onClick={onReset}
          className="w-full py-2.5 px-4 rounded-lg text-sm font-medium bg-brand hover:bg-brand-hover text-text-inverse inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowCounterClockwise size={16} />
          <span>Start over</span>
        </button>
      </div>
    </div>
  );
};
