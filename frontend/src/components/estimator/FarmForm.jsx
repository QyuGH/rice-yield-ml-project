import { useState } from "react";
import {
  ArrowCounterClockwise,
  ArrowRight,
  CloudSun,
  MapPin,
  Plant,
  ShieldCheck,
} from "@phosphor-icons/react";

const INITIAL_FORM = {
  province: "Iloilo",
  season: "Wet",
  farmAreaHa: "",
  riceVariety: "Hybrid",
  irrigation: "Irrigated",
  mechanized: 1,
  rainfallMm: "",
  avgTempC: "",
  fertilizerKgPerHa: "",
  soilPh: "",
  pestDamageIndex: "",
  typhoonsInSeason: "",
  farmerExperienceYrs: "",
};

const REQUIRED_FIELDS = [
  "province",
  "season",
  "farmAreaHa",
  "riceVariety",
  "irrigation",
  "mechanized",
  "rainfallMm",
  "avgTempC",
  "pestDamageIndex",
  "typhoonsInSeason",
  "farmerExperienceYrs",
];

const validateForm = (values) => {
  const errors = {};

  const checkRequiredNumber = (
    key,
    min,
    max,
    wholeOnly = false,
    strictMin = false,
  ) => {
    const raw = values[key];
    if (raw === "" || raw === null) {
      errors[key] = "This field is required.";
      return;
    }
    const num = Number(raw);
    if (Number.isNaN(num)) {
      errors[key] = "Enter a valid number.";
      return;
    }
    if (wholeOnly && !Number.isInteger(num)) {
      errors[key] = "Enter a whole number.";
      return;
    }
    if (min !== null && (strictMin ? num <= min : num < min)) {
      errors[key] =
        max !== null
          ? `Must be between ${min} and ${max}.`
          : `Must be greater than ${min}.`;
      return;
    }
    if (max !== null && num > max) {
      errors[key] = `Must be between ${min} and ${max}.`;
    }
  };

  checkRequiredNumber("farmAreaHa", 0, 1000, false, true);
  checkRequiredNumber("rainfallMm", 0, 5000);
  checkRequiredNumber("avgTempC", 20, 45);
  checkRequiredNumber("pestDamageIndex", 0, 1);
  checkRequiredNumber("typhoonsInSeason", 0, 30, true);
  checkRequiredNumber("farmerExperienceYrs", 0, 90, true);

  if (values.fertilizerKgPerHa !== "" && values.fertilizerKgPerHa !== null) {
    const fert = Number(values.fertilizerKgPerHa);
    if (Number.isNaN(fert) || fert < 0 || fert > 1000) {
      errors.fertilizerKgPerHa = "Must be between 0 and 1000.";
    }
  }

  if (values.soilPh !== "" && values.soilPh !== null) {
    const ph = Number(values.soilPh);
    if (Number.isNaN(ph) || ph < 0 || ph > 14) {
      errors.soilPh = "Soil pH must be between 0 and 14.";
    }
  }

  return errors;
};

export const FarmForm = ({
  modelInfo,
  isLoading,
  hasResult,
  serverFieldErrors,
  onSubmit,
  onReset,
}) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [localErrors, setLocalErrors] = useState({});

  const provinces = modelInfo?.inputs?.province?.allowed_values || [
    "Aklan",
    "Antique",
    "Capiz",
    "Guimaras",
    "Iloilo",
    "Negros Occidental",
  ];
  const varieties = modelInfo?.inputs?.rice_variety?.allowed_values || [
    "Hybrid",
    "Inbred",
    "Traditional",
  ];

  const mergedErrors = { ...serverFieldErrors, ...localErrors };

  const completedCount = REQUIRED_FIELDS.filter((key) => {
    const val = form[key];
    return val !== "" && val !== null && val !== undefined;
  }).length;

  const isComplete = completedCount === REQUIRED_FIELDS.length;

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (localErrors[key]) {
      setLocalErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setLocalErrors(errors);
      return;
    }
    setLocalErrors({});
    onSubmit(form);
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setLocalErrors({});
    onReset();
  };

  const inputClass = (key) =>
    `w-full bg-surface-card border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand ${
      mergedErrors[key] ? "border-error" : "border-border-default"
    }`;

  const renderToggle = (key, options) => (
    <div className="grid grid-cols-2 bg-surface-muted p-1 rounded-lg border border-border-default">
      {options.map((opt) => {
        const active = form[key] === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => handleChange(key, opt.value)}
            className={`py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              active
                ? "bg-surface-card text-brand shadow-xs"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-card border border-border-default rounded-xl p-5 sm:p-6 space-y-6"
    >
      <div>
        <h2 className="text-base font-semibold text-text-primary">
          Farm conditions
        </h2>
        <p className="text-xs text-text-secondary mt-0.5">
          Use your best available information. Required fields must be
          completed.
        </p>
      </div>

      <div className="border-t border-border-subtle pt-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <MapPin size={16} className="text-brand" />
          <span>Location &amp; Season</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Province
            </label>
            <select
              value={form.province}
              onChange={(e) => handleChange("province", e.target.value)}
              className={inputClass("province")}
            >
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {mergedErrors.province && (
              <p className="text-xs text-error mt-1">{mergedErrors.province}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Season
            </label>
            {renderToggle("season", [
              { label: "Wet", value: "Wet" },
              { label: "Dry", value: "Dry" },
            ])}
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <Plant size={16} className="text-brand" />
          <span>Farm &amp; Crop</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Farm Area
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                placeholder="e.g. 2.5"
                value={form.farmAreaHa}
                onChange={(e) => handleChange("farmAreaHa", e.target.value)}
                className={`${inputClass("farmAreaHa")} pr-10`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                ha
              </span>
            </div>
            {mergedErrors.farmAreaHa && (
              <p className="text-xs text-error mt-1">
                {mergedErrors.farmAreaHa}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Rice Variety
            </label>
            <select
              value={form.riceVariety}
              onChange={(e) => handleChange("riceVariety", e.target.value)}
              className={inputClass("riceVariety")}
            >
              {varieties.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            {mergedErrors.riceVariety && (
              <p className="text-xs text-error mt-1">
                {mergedErrors.riceVariety}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Irrigation
            </label>
            {renderToggle("irrigation", [
              { label: "Irrigated", value: "Irrigated" },
              { label: "Rainfed", value: "Rainfed" },
            ])}
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Mechanized
            </label>
            {renderToggle("mechanized", [
              { label: "Yes", value: 1 },
              { label: "No", value: 0 },
            ])}
            <p className="text-xs text-text-secondary mt-1.5">
              Yes if tractors or harvesters are used.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <CloudSun size={16} className="text-brand" />
          <span>Weather &amp; Soil</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Rainfall
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                placeholder="e.g. 1420"
                value={form.rainfallMm}
                onChange={(e) => handleChange("rainfallMm", e.target.value)}
                className={`${inputClass("rainfallMm")} pr-12`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                mm
              </span>
            </div>
            {mergedErrors.rainfallMm && (
              <p className="text-xs text-error mt-1">
                {mergedErrors.rainfallMm}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Average Temperature
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                placeholder="e.g. 27.5"
                value={form.avgTempC}
                onChange={(e) => handleChange("avgTempC", e.target.value)}
                className={`${inputClass("avgTempC")} pr-10`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                °C
              </span>
            </div>
            {mergedErrors.avgTempC && (
              <p className="text-xs text-error mt-1">{mergedErrors.avgTempC}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-text-primary">
                Fertilizer
              </label>
              <span className="text-xs text-text-muted">Optional</span>
            </div>
            <div className="relative">
              <input
                type="number"
                step="any"
                placeholder="e.g. 110"
                value={form.fertilizerKgPerHa}
                onChange={(e) =>
                  handleChange("fertilizerKgPerHa", e.target.value)
                }
                className={`${inputClass("fertilizerKgPerHa")} pr-14`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                kg/ha
              </span>
            </div>
            {mergedErrors.fertilizerKgPerHa ? (
              <p className="text-xs text-error mt-1">
                {mergedErrors.fertilizerKgPerHa}
              </p>
            ) : (
              <p className="text-xs text-text-secondary mt-1.5">
                If left blank, a typical regional value will be used.
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-text-primary">
                Soil pH
              </label>
              <span className="text-xs text-text-muted">Optional</span>
            </div>
            <input
              type="number"
              step="any"
              placeholder="e.g. 6.2"
              value={form.soilPh}
              onChange={(e) => handleChange("soilPh", e.target.value)}
              className={inputClass("soilPh")}
            />
            {mergedErrors.soilPh ? (
              <p className="text-xs text-error mt-1">{mergedErrors.soilPh}</p>
            ) : (
              <p className="text-xs text-text-secondary mt-1.5">
                If left blank, a typical regional value will be used.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <ShieldCheck size={16} className="text-brand" />
          <span>Risk &amp; Experience</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Pest Damage Index
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                placeholder="e.g. 0.18"
                value={form.pestDamageIndex}
                onChange={(e) =>
                  handleChange("pestDamageIndex", e.target.value)
                }
                className={`${inputClass("pestDamageIndex")} pr-12`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                0 to 1
              </span>
            </div>
            {mergedErrors.pestDamageIndex ? (
              <p className="text-xs text-error mt-1">
                {mergedErrors.pestDamageIndex}
              </p>
            ) : (
              <p className="text-xs text-text-secondary mt-1.5">
                0 means no visible damage. 1 means severe damage.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Typhoons in Season
            </label>
            <input
              type="number"
              step="1"
              placeholder="e.g. 0"
              value={form.typhoonsInSeason}
              onChange={(e) => handleChange("typhoonsInSeason", e.target.value)}
              className={inputClass("typhoonsInSeason")}
            />
            {mergedErrors.typhoonsInSeason && (
              <p className="text-xs text-error mt-1">
                {mergedErrors.typhoonsInSeason}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-text-primary mb-1.5">
              Farmer Experience
            </label>
            <div className="relative">
              <input
                type="number"
                step="1"
                placeholder="e.g. 12"
                value={form.farmerExperienceYrs}
                onChange={(e) =>
                  handleChange("farmerExperienceYrs", e.target.value)
                }
                className={`${inputClass("farmerExperienceYrs")} pr-10`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                yrs
              </span>
            </div>
            {mergedErrors.farmerExperienceYrs && (
              <p className="text-xs text-error mt-1">
                {mergedErrors.farmerExperienceYrs}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <span>
            {completedCount} of {REQUIRED_FIELDS.length} required fields
            completed
          </span>
          {hasResult && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary cursor-pointer"
            >
              <ArrowCounterClockwise size={14} />
              Start over
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={!isComplete || isLoading}
          className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors ${
            isComplete && !isLoading
              ? "bg-brand hover:bg-brand-hover text-text-inverse cursor-pointer"
              : "bg-border-default text-text-secondary cursor-not-allowed"
          }`}
        >
          <span>
            {isLoading
              ? "Estimating..."
              : hasResult
                ? "Update Estimate"
                : "Estimate Yield"}
          </span>
        </button>

        {!isComplete && (
          <p className="text-xs text-text-secondary text-center">
            Complete all required fields with valid values to continue.
          </p>
        )}
      </div>
    </form>
  );
};
