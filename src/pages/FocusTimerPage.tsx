import React, { useState } from 'react';
import {
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { TimerMode } from '../types';
import { getDailySessions, getDailyStudySeconds, getGoalProgress } from '../utils/analytics';
import { formatCountdown, formatDuration, toLocalDateKey } from '../utils/formatters';
import { SubjectModal } from '../components/common/SubjectModal';

const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus',
  short_break: 'Short Break',
  long_break: 'Long Break',
};

const MODE_COLORS: Record<TimerMode, string> = {
  focus: '#635BFF',
  short_break: '#22C58B',
  long_break: '#8B80F9',
};

export const FocusTimerPage: React.FC = () => {
  const {
    settings,
    subjects,
    sessions,
    goals,
    timerState,
    displaySeconds,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipSession,
    switchTimerMode,
    selectSubjectForTimer,
    setActivePage,
  } = useFocusFlow();

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const todayKey = toLocalDateKey();
  const todaySessions = getDailySessions(sessions, todayKey);
  const todaySeconds = getDailyStudySeconds(sessions, todayKey);
  const dailyGoal = getGoalProgress(todaySeconds, goals.dailyTargetMinutes);

  const selectedSubject = subjects.find((s) => s.id === timerState.selectedSubjectId) ?? null;
  const activeColor = MODE_COLORS[timerState.mode];

  // Circular SVG geometry
  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const totalSecs = Math.max(1, timerState.plannedDurationSeconds);
  const progressRatio = Math.min(1, Math.max(0, displaySeconds / totalSecs));
  const strokeDashoffset = circumference * (1 - progressRatio);

  const isRunning = timerState.status === 'running';
  const isPaused = timerState.status === 'paused';
  const isIdle = timerState.status === 'idle';
  const isFocusLocked = timerState.mode === 'focus' && (isRunning || isPaused);

  const handleStart = () => {
    setValidationError(null);
    const res = startTimer();
    if (!res.ok && res.error) {
      setValidationError(res.error);
    }
  };

  const completedInCycle = timerState.completedFocusInCycle % settings.longBreakInterval;
  const cycleSteps = Array.from({ length: settings.longBreakInterval }, (_, i) => i);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Main Central Timer Card */}
      <section className="flex flex-col items-center rounded-2xl border border-[#E9EAF1] bg-white p-6 sm:p-8 lg:col-span-8 dark:border-[#26293B] dark:bg-[#171926]">
        {/* Mode Switcher Tabs */}
        <div
          className="inline-flex rounded-xl bg-[#F7F8FC] p-1 dark:bg-[#0F111A]"
          role="tablist"
          aria-label="Timer modes"
        >
          {(['focus', 'short_break', 'long_break'] as TimerMode[]).map((mode) => {
            const active = timerState.mode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setValidationError(null);
                  switchTimerMode(mode);
                }}
                className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                  active
                    ? 'bg-white text-[#202438] shadow-sm dark:bg-[#171926] dark:text-[#F1F3FA]'
                    : 'text-[#85899B] hover:text-[#202438] dark:text-[#9CA1B8] dark:hover:text-[#F1F3FA]'
                }`}
              >
                {MODE_LABELS[mode]}
              </button>
            );
          })}
        </div>

        {/* Circular Timer Ring */}
        <div className="relative mt-8 flex h-[280px] w-[280px] items-center justify-center sm:h-[300px] sm:w-[300px]">
          <svg
            className="h-full w-full -rotate-90 transform"
            viewBox="0 0 280 280"
            aria-hidden="true"
          >
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-[#E9EAF1] dark:text-[#26293B]"
            />
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke={activeColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-300 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <span
              className="text-xs font-semibold tracking-wide"
              style={{ color: activeColor }}
            >
              {MODE_LABELS[timerState.mode]} ·{' '}
              {isRunning ? 'Running' : isPaused ? 'Paused' : 'Ready'}
            </span>

            <div className="mt-2 font-mono-tabular text-5xl font-bold tracking-tight text-[#202438] sm:text-6xl dark:text-[#F1F3FA]">
              {formatCountdown(displaySeconds)}
            </div>

            <p className="mt-2 max-w-[190px] truncate text-xs text-[#85899B] dark:text-[#9CA1B8]">
              {timerState.mode === 'focus'
                ? selectedSubject
                  ? selectedSubject.name
                  : 'No subject selected'
                : 'Rest and recharge'}
            </p>
          </div>
        </div>

        {/* Primary Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {isIdle && (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex min-h-[46px] min-w-[140px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] whitespace-nowrap shrink-0"
              style={{ backgroundColor: activeColor }}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start</span>
            </button>
          )}

          {isRunning && (
            <button
              type="button"
              onClick={pauseTimer}
              className="inline-flex min-h-[46px] min-w-[140px] items-center justify-center gap-2 rounded-xl bg-[#202438] px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#202438] whitespace-nowrap shrink-0 dark:bg-[#F1F3FA] dark:text-[#0F111A]"
            >
              <Pause className="h-4 w-4 fill-current" />
              <span>Pause</span>
            </button>
          )}

          {isPaused && (
            <button
              type="button"
              onClick={resumeTimer}
              className="inline-flex min-h-[46px] min-w-[140px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] whitespace-nowrap shrink-0"
              style={{ backgroundColor: activeColor }}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setValidationError(null);
              resetTimer();
            }}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E9EAF1] px-4 py-2.5 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap shrink-0 dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
            aria-label="Reset timer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setValidationError(null);
              skipSession();
            }}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E9EAF1] px-4 py-2.5 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap shrink-0 dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
            aria-label="Skip current session"
          >
            <SkipForward className="h-4 w-4" />
            <span>Skip</span>
          </button>
        </div>

        {/* Pomodoro Cycle Indicator */}
        <div className="mt-8 flex flex-col items-center gap-2 border-t border-[#E9EAF1] pt-6 w-full max-w-md dark:border-[#26293B]">
          <div className="flex w-full items-center justify-between text-xs text-[#85899B] dark:text-[#9CA1B8]">
            <span>Pomodoro cycle progress</span>
            <span className="font-mono-tabular font-medium text-[#202438] dark:text-[#F1F3FA]">
              {timerState.completedFocusInCycle} / {settings.longBreakInterval} sessions
            </span>
          </div>
          <div className="flex w-full gap-2">
            {cycleSteps.map((stepIdx) => {
              const filled =
                timerState.completedFocusInCycle >= settings.longBreakInterval ||
                stepIdx < completedInCycle;
              return (
                <div
                  key={stepIdx}
                  className="h-2 flex-1 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: filled ? '#635BFF' : undefined,
                  }}
                >
                  {!filled && (
                    <div className="h-full w-full rounded-full bg-[#E9EAF1] dark:bg-[#26293B]" />
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Long break triggers every {settings.longBreakInterval} completed focus sessions
          </p>
        </div>
      </section>

      {/* Right Column: Subject Selection & Session Context */}
      <aside className="space-y-6 lg:col-span-4">
        {/* Subject Selector Card */}
        <div className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
              Study Subject
            </h3>
            <button
              type="button"
              onClick={() => setSubjectModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#635BFF] transition-colors hover:bg-[#635BFF]/10 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Subject</span>
            </button>
          </div>

          <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Every focus session is tracked against a subject.
          </p>

          {subjects.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#E9EAF1] p-4 text-center dark:border-[#26293B]">
              <p className="text-sm text-[#85899B] dark:text-[#9CA1B8]">
                Add your first subject to start tracking focus sessions.
              </p>
              <button
                type="button"
                onClick={() => setSubjectModalOpen(true)}
                className="mt-3 min-h-[40px] rounded-xl bg-[#635BFF] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#5249F5]"
              >
                Create Subject
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-2 max-h-[280px] overflow-y-auto pr-1">
              {subjects.map((subject) => {
                const isSelected = timerState.selectedSubjectId === subject.id;
                return (
                  <button
                    key={subject.id}
                    type="button"
                    disabled={isFocusLocked}
                    onClick={() => {
                      setValidationError(null);
                      selectSubjectForTimer(subject.id);
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                      isSelected
                        ? 'border-[#635BFF] bg-[#635BFF]/8 text-[#202438] dark:bg-[#635BFF]/15 dark:text-[#F1F3FA]'
                        : 'border-[#E9EAF1] bg-[#F7F8FC]/60 text-[#202438] hover:border-[#635BFF]/40 dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]'
                    } ${isFocusLocked ? 'cursor-not-allowed opacity-75' : ''}`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-[4px]"
                        style={{ backgroundColor: subject.color }}
                      />
                      <span className="truncate font-medium">{subject.name}</span>
                    </div>
                    {isSelected && (
                      <span className="shrink-0 text-xs font-semibold text-[#635BFF]">
                        Selected
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {isFocusLocked && (
            <p className="mt-3 text-xs text-[#85899B] dark:text-[#9CA1B8]">
              Subject is locked while a focus session is active. Reset to switch subjects.
            </p>
          )}

          {validationError && (
            <p
              role="alert"
              className="mt-3 rounded-xl bg-[#F06565]/10 px-3.5 py-2.5 text-xs font-medium text-[#F06565]"
            >
              {validationError}
            </p>
          )}
        </div>

        {/* Today's Progress & Timer Config Summary */}
        <div className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
              Today&apos;s Summary
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('settings')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#85899B] hover:text-[#202438] dark:text-[#9CA1B8] dark:hover:text-[#F1F3FA]"
              title="Customize timer durations"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Configure</span>
            </button>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#85899B] dark:text-[#9CA1B8]">Completed today</span>
              <span className="font-mono-tabular font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {todaySessions.length} {todaySessions.length === 1 ? 'session' : 'sessions'} ·{' '}
                {formatDuration(todaySeconds)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#85899B] dark:text-[#9CA1B8]">Daily goal</span>
              <span className="font-mono-tabular font-semibold text-[#635BFF]">
                {dailyGoal.exactPercentage}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E9EAF1] dark:bg-[#26293B]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${dailyGoal.percentage}%`,
                  backgroundColor: dailyGoal.isAchieved ? '#22C58B' : '#635BFF',
                }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#E9EAF1] pt-4 text-center dark:border-[#26293B]">
            <div>
              <span className="block text-[11px] text-[#85899B] dark:text-[#9CA1B8]">Focus</span>
              <span className="font-mono-tabular text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {settings.focusMinutes}m
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
                Short Break
              </span>
              <span className="font-mono-tabular text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {settings.shortBreakMinutes}m
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
                Long Break
              </span>
              <span className="font-mono-tabular text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {settings.longBreakMinutes}m
              </span>
            </div>
          </div>
        </div>
      </aside>

      <SubjectModal
        isOpen={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        onSaved={(subj) => {
          setValidationError(null);
          if (!isFocusLocked) {
            selectSubjectForTimer(subj.id);
          }
        }}
      />
    </div>
  );
};
