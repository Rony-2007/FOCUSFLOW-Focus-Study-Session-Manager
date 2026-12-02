import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9EAF1] bg-white px-6 py-12 text-center dark:border-[#26293B] dark:bg-[#171926]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#85899B] dark:text-[#9CA1B8]">
        {description}
      </p>
      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="min-h-[40px] rounded-xl bg-[#635BFF] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#5249F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] whitespace-nowrap shrink-0"
            >
              {actionLabel}
            </button>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="min-h-[40px] rounded-xl border border-[#E9EAF1] px-4 py-2 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] focus-visible:outline-2 focus-visible:outline-[#635BFF] whitespace-nowrap shrink-0 dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
            >
              {secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
