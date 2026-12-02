import { useCallback, useEffect, useState } from "react";
import { fetchModelInfo } from "@/services/yieldService";

export const useModelInfo = () => {
  const [modelInfo, setModelInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await fetchModelInfo();
      setModelInfo(data);
    } catch (err) {
      setError(
        err.message || "Could not load model details. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { modelInfo, isLoading, error, retry: load };
};
