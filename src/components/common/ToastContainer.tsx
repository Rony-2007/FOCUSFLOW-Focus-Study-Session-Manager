import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useFocusFlow } from '../../context/FocusFlowContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFocusFlow();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2.5 lg:bottom-6"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22C58B]" />
          ) : toast.type === 'error' || toast.type === 'warning' ? (
            <AlertCircle
              className={`h-5 w-5 shrink-0 ${
                toast.type === 'error' ? 'text-[#F06565]' : 'text-[#F4B740]'
              }`}
            />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-[#635BFF]" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#E9EAF1] bg-white p-4 shadow-lg transition-all duration-150 dark:border-[#26293B] dark:bg-[#171926]"
            role="status"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#85899B] dark:text-[#9CA1B8]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-[#85899B] transition-colors hover:bg-[#F7F8FC] hover:text-[#202438] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
