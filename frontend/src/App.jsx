import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { useModelInfo } from "@/hooks/useModelInfo";
import { usePrediction } from "@/hooks/usePrediction";
import { AboutModelPage } from "@/pages/AboutModelPage";
import { EstimatorPage } from "@/pages/EstimatorPage";

export const App = () => {
  const [activePage, setActivePage] = useState("estimator");
  const {
    modelInfo,
    isLoading: isModelLoading,
    error: modelError,
    retry,
  } = useModelInfo();
  const {
    prediction,
    submittedValues,
    isLoading: isPredicting,
    error: predictError,
    fieldErrors,
    predict,
    reset,
  } = usePrediction();

  return (
    <div className="min-h-screen bg-surface-page text-text-primary">
      <Header activePage={activePage} onNavigate={setActivePage} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div key={activePage} className="animate-fade-up">
          {activePage === "estimator" ? (
            <EstimatorPage
              modelInfo={modelInfo}
              prediction={prediction}
              submittedValues={submittedValues}
              isLoading={isPredicting}
              error={predictError}
              fieldErrors={fieldErrors}
              onPredict={predict}
              onReset={reset}
            />
          ) : (
            <AboutModelPage
              modelInfo={modelInfo}
              isLoading={isModelLoading}
              error={modelError}
              onRetry={retry}
            />
          )}
        </div>
      </main>
    </div>
  );
};
