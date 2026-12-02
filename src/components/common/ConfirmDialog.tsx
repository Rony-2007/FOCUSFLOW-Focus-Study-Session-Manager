import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E9EAF1] bg-white p-6 shadow-xl transition-all duration-150 dark:border-[#26293B] dark:bg-[#171926]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                variant === 'danger'
                  ? 'bg-[#F06565]/12 text-[#F06565]'
                  : 'bg-[#635BFF]/12 text-[#635BFF]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="confirm-dialog-title"
                className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]"
              >
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#85899B] dark:text-[#9CA1B8]">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-[#85899B] transition-colors hover:bg-[#F7F8FC] hover:text-[#202438] focus-visible:outline-2 focus-visible:outline-[#635BFF] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] rounded-xl border border-[#E9EAF1] px-4 py-2 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] focus-visible:outline-2 focus-visible:outline-[#635BFF] whitespace-nowrap shrink-0 dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 ${
              variant === 'danger'
                ? 'bg-[#F06565] focus-visible:outline-[#F06565]'
                : 'bg-[#635BFF] focus-visible:outline-[#635BFF]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
