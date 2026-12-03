import { FarmForm } from "@/components/estimator/FarmForm";
import { PredictionResult } from "@/components/estimator/PredictionResult";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";

export const EstimatorPage = ({
  modelInfo,
  prediction,
  submittedValues,
  isLoading,
  error,
  fieldErrors,
  onPredict,
  onReset,
}) => {
  const showResult = isLoading || Boolean(prediction);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mt-1">
          Estimate your farm&apos;s rice yield
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Enter the farm conditions below to explore a likely yield and the
          factors behind it.
        </p>
      </div>

      <ErrorBanner message={error} />

      {showResult ? (
        <PredictionResult
          prediction={prediction}
          submittedValues={submittedValues}
          isLoading={isLoading}
          onReset={onReset}
        />
      ) : (
        <FarmForm
          modelInfo={modelInfo}
          isLoading={isLoading}
          hasResult={false}
          serverFieldErrors={fieldErrors}
          onSubmit={onPredict}
          onReset={onReset}
        />
      )}
    </div>
  );
};
