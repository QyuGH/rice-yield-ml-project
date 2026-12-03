import {
  ChartBar,
  CheckCircle,
  Database,
  Flask,
  Gauge,
  Info,
  ShieldCheck,
} from "@phosphor-icons/react";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";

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

export const AboutModelPage = ({ modelInfo, isLoading, error, onRetry }) => {
  if (isLoading) {
    return (
      <div className="bg-surface-card border border-border-default rounded-xl p-8 text-center">
        <p className="text-sm text-text-secondary">Loading model details...</p>
      </div>
    );
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }

  if (!modelInfo) {
    return null;
  }

  const {
    model,
    test_metrics: testMetrics,
    feature_importance: importance,
  } = modelInfo;

  const importanceEntries = Object.entries(importance || {}).sort(
    (a, b) => Math.abs(b[1]) - Math.abs(a[1]),
  );
  const maxImportance = Math.max(
    ...importanceEntries.map(([, val]) => Math.abs(val)),
    0.01,
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
          About the model
        </h1>
        <p className="text-sm text-text-secondary mt-1 max-w-2xl">
          This model looks for patterns between farm conditions and recorded
          rice yields in Western Visayas. It estimates a likely yield, not a
          guaranteed harvest.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-surface-card border border-border-default rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <Flask size={18} />
            </div>
            <h2 className="text-base font-semibold text-text-primary">
              Model algorithm
            </h2>
          </div>
          <p className="text-sm font-medium text-text-primary">{model.name}</p>
          <p className="text-xs text-text-secondary leading-relaxed">
            Includes squared and interaction terms to capture how farm
            conditions work together when estimating yield.
          </p>
        </div>

        <div className="bg-surface-card border border-border-default rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <Database size={18} />
            </div>
            <h2 className="text-base font-semibold text-text-primary">
              Synthetic Western Visayas Rice Yield Dataset
            </h2>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Learned from recorded farm conditions and yields, then checked
            against unseen test farms.
          </p>
          <div className="border-t border-border-subtle pt-3 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xl font-bold text-text-primary tabular-nums">
                {model.training_rows.toLocaleString()}
              </p>
              <p className="text-xs text-text-secondary">Training rows</p>
            </div>
            <div>
              <p className="text-xl font-bold text-text-primary tabular-nums">
                {model.test_rows.toLocaleString()}
              </p>
              <p className="text-xs text-text-secondary">Test rows</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface-card border border-border-default rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
            <Gauge size={18} />
          </div>
          <h2 className="text-base font-semibold text-text-primary">
            Test performance
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-surface-muted rounded-xl p-4 space-y-1">
            <p className="text-2xl font-bold text-text-primary tabular-nums">
              {testMetrics.r2.toFixed(2)}
            </p>
            <p className="text-xs font-semibold text-text-primary">R²</p>
            <p className="text-xs text-text-secondary leading-relaxed">
              Explains about {Math.round(testMetrics.r2 * 100)}% of the
              variation in the test data.
            </p>
          </div>

          <div className="bg-surface-muted rounded-xl p-4 space-y-1">
            <p className="text-2xl font-bold text-text-primary tabular-nums">
              {testMetrics.rmse.toFixed(2)}
            </p>
            <p className="text-xs font-semibold text-text-primary">RMSE</p>
            <p className="text-xs text-text-secondary leading-relaxed">
              Larger prediction errors are typically around{" "}
              {testMetrics.rmse.toFixed(2)} {model.target_unit}.
            </p>
          </div>

          <div className="bg-surface-muted rounded-xl p-4 space-y-1">
            <p className="text-2xl font-bold text-text-primary tabular-nums">
              {testMetrics.mae.toFixed(2)}
            </p>
            <p className="text-xs font-semibold text-text-primary">MAE</p>
            <p className="text-xs text-text-secondary leading-relaxed">
              Predictions differed by {testMetrics.mae.toFixed(2)}{" "}
              {model.target_unit} on average.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-surface-card border border-border-default rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
            <ChartBar size={18} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Feature importance
            </h2>
            <p className="text-xs text-text-secondary">
              Relative influence of the leading inputs on the model&apos;s
              predictions.
            </p>
          </div>
        </div>

        <div className="bg-surface-muted border border-border-default rounded-lg px-4 py-2.5 flex items-center gap-2.5 text-xs text-text-secondary">
          <Info size={16} className="shrink-0" />
          <span>
            Importance shows what the model relies on most. It does not prove
            that one factor directly causes higher or lower yield.
          </span>
        </div>

        <div className="space-y-3">
          {importanceEntries.slice(0, 6).map(([field, value]) => {
            const percent = Math.max(
              Math.round((Math.abs(value) / maxImportance) * 100),
              4,
            );
            return (
              <div key={field}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-text-primary">
                    {FIELD_LABELS[field] || field}
                  </span>
                  <span className="text-text-secondary tabular-nums">
                    {percent}%
                  </span>
                </div>
                <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-surface-card border border-border-default rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
            <ShieldCheck size={18} />
          </div>
          <h2 className="text-base font-semibold text-text-primary">
            Use the estimate with care
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-text-secondary">
          <div className="flex items-start gap-2">
            <CheckCircle size={16} className="text-brand shrink-0 mt-0.5" />
            <span>
              Trained on Western Visayas data and may be less reliable
              elsewhere.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle size={16} className="text-brand shrink-0 mt-0.5" />
            <span>
              Unusual weather and disease outbreaks may not be fully
              represented.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle size={16} className="text-brand shrink-0 mt-0.5" />
            <span>
              Local farm practices can affect yields in ways the model does not
              capture.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle size={16} className="text-brand shrink-0 mt-0.5" />
            <span>
              For educational and what-if exploration only—not for real
              agricultural, academic, disaster, financial, or medical decisions.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
