import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";

export const ErrorBanner = ({ message, onRetry }) => {
  if (!message) {
    return null;
  }

  return (
    <div className="bg-error-soft border border-error-border rounded-xl px-4 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        <WarningCircle size={20} className="text-error shrink-0" />
        <p className="text-sm text-error">{message}</p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-error hover:underline shrink-0 cursor-pointer"
        >
          <ArrowClockwise size={14} />
          Try again
        </button>
      )}
    </div>
  );
};
