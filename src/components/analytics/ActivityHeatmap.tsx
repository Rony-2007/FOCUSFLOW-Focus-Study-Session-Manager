import React, { useMemo, useState } from 'react';
import { StudySession } from '../../types';
import { getStudyHeatmapData, HeatmapCell } from '../../utils/analytics';
import { formatDisplayDate, formatDuration } from '../../utils/formatters';

interface ActivityHeatmapProps {
  sessions: StudySession[];
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ sessions }) => {
  const { weeks } = useMemo(() => getStudyHeatmapData(sessions, 16), [sessions]);
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

  const levelClass = (cell: HeatmapCell): string => {
    if (cell.isFuture) {
      return 'bg-transparent border border-dashed border-[#E9EAF1] dark:border-[#26293B] opacity-40 cursor-default';
    }
    if (cell.level === 0) {
      return 'bg-[#F1F2F7] dark:bg-[#1E2132] hover:ring-2 hover:ring-[#635BFF]/40';
    }
    if (cell.level === 1) {
      return 'bg-[#D7D4FF] dark:bg-[#3A357A] hover:ring-2 hover:ring-[#635BFF]/60';
    }
    if (cell.level === 2) {
      return 'bg-[#8B80F9] dark:bg-[#7A6FF2] hover:ring-2 hover:ring-[#635BFF]';
    }
    return 'bg-[#635BFF] hover:ring-2 hover:ring-[#202438] dark:hover:ring-white';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
            Study Activity Heatmap
          </h3>
          <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Past 16 weeks of daily study intensity. Hover or tap a day to inspect details.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
          <span>Less</span>
          <span className="h-3 w-3 rounded-[3px] bg-[#F1F2F7] dark:bg-[#1E2132]" title="No study" />
          <span className="h-3 w-3 rounded-[3px] bg-[#D7D4FF] dark:bg-[#3A357A]" title="Low (< 50m)" />
          <span className="h-3 w-3 rounded-[3px] bg-[#8B80F9]" title="Moderate (50m - 2h)" />
          <span className="h-3 w-3 rounded-[3px] bg-[#635BFF]" title="High (2h+)" />
          <span>More</span>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full items-start gap-2">
          {/* Weekday labels */}
          <div className="grid grid-rows-7 gap-1.5 pt-0.5 text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
            {DAY_LABELS.map((day, idx) => (
              <span key={day} className="flex h-4 items-center leading-none">
                {idx % 2 === 0 ? day : ''}
              </span>
            ))}
          </div>

          {/* 16 Weeks Columns */}
          <div className="grid flex-1 grid-cols-16 gap-1.5 min-w-[460px]">
            {weeks.map((weekCol, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                {weekCol.map((cell) => {
                  const isSelected = selectedCell?.dateKey === cell.dateKey;
                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      disabled={cell.isFuture}
                      onMouseEnter={() => !cell.isFuture && setSelectedCell(cell)}
                      onFocus={() => !cell.isFuture && setSelectedCell(cell)}
                      onClick={() => !cell.isFuture && setSelectedCell(cell)}
                      className={`h-4 w-full min-w-[14px] rounded-[4px] transition-all ${levelClass(
                        cell
                      )} ${isSelected ? 'ring-2 ring-[#202438] dark:ring-white' : ''}`}
                      aria-label={`${formatDisplayDate(cell.dateKey)}: ${formatDuration(
                        cell.totalSeconds
                      )}, ${cell.sessionCount} sessions`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected / Hovered Day Details Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-4 py-3 text-xs dark:border-[#26293B] dark:bg-[#0F111A]">
        {selectedCell ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {formatDisplayDate(selectedCell.dateKey)}
              </span>
              <span aria-hidden="true" className="text-[#85899B]">
                ·
              </span>
              <span className="font-mono-tabular font-medium text-[#635BFF]">
                {formatDuration(selectedCell.totalSeconds)}
              </span>
              <span aria-hidden="true" className="text-[#85899B]">
                ·
              </span>
              <span className="text-[#85899B] dark:text-[#9CA1B8]">
                {selectedCell.sessionCount}{' '}
                {selectedCell.sessionCount === 1 ? 'session' : 'sessions'}
              </span>
            </div>
            <div className="text-[#85899B] dark:text-[#9CA1B8]">
              {selectedCell.subjects.length > 0
                ? `Subjects: ${selectedCell.subjects.join(', ')}`
                : 'No completed focus sessions on this day'}
            </div>
          </>
        ) : (
          <span className="text-[#85899B] dark:text-[#9CA1B8]">
            Hover or tap any square in the heatmap to inspect study time, session count, and subjects.
          </span>
        )}
      </div>
    </div>
  );
};
