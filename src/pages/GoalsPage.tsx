import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Target } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { getGoalsSummary, getWeeklyChartData } from '../utils/analytics';
import { formatDuration, formatMinutesReadable } from '../utils/formatters';

export const GoalsPage: React.FC = () => {
  const { sessions, goals, updateGoals, addToast } = useFocusFlow();

  const [dailyInput, setDailyInput] = useState(String(goals.dailyTargetMinutes));
  const [weeklyInput, setWeeklyInput] = useState(String(goals.weeklyTargetMinutes));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDailyInput(String(goals.dailyTargetMinutes));
    setWeeklyInput(String(goals.weeklyTargetMinutes));
  }, [goals]);

  const summary = getGoalsSummary(sessions, goals);
  const weeklyDays = getWeeklyChartData(sessions);
  const dailyTargetSeconds = goals.dailyTargetMinutes * 60;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const dailyVal = Number(dailyInput);
    const weeklyVal = Number(weeklyInput);
    const res = updateGoals({
      dailyTargetMinutes: dailyVal,
      weeklyTargetMinutes: weeklyVal,
    });
    if (!res.ok) {
      setError(res.error ?? 'Invalid goal targets.');
      return;
    }
    addToast({
      type: 'success',
      title: 'Study goals updated',
      description: `Daily: ${formatMinutesReadable(dailyVal)} · Weekly: ${formatMinutesReadable(
        weeklyVal
      )}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Progress Overview Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Daily Goal Card */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
                  Daily Study Goal
                </h2>
                <p className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Calculated from today&apos;s completed focus sessions
                </p>
              </div>
            </div>
            {summary.daily.isAchieved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C58B]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Goal Achieved</span>
              </span>
            )}
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Completed Today</span>
              <p className="mt-1 font-mono-tabular text-3xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(summary.daily.completedSeconds)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Completion</span>
              <p
                className={`mt-1 font-mono-tabular text-2xl font-bold ${
                  summary.daily.isAchieved ? 'text-[#22C58B]' : 'text-[#635BFF]'
                }`}
              >
                {summary.daily.exactPercentage}%
              </p>
            </div>
          </div>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#E9EAF1] dark:bg-[#26293B]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${summary.daily.percentage}%`,
                backgroundColor: summary.daily.isAchieved ? '#22C58B' : '#635BFF',
              }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#85899B] dark:text-[#9CA1B8]">
            <span>
              Daily Target:{' '}
              <strong className="font-mono-tabular text-[#202438] dark:text-[#F1F3FA]">
                {formatMinutesReadable(goals.dailyTargetMinutes)}
              </strong>
            </span>
            <span>
              Remaining:{' '}
              <strong className="font-mono-tabular text-[#202438] dark:text-[#F1F3FA]">
                {summary.daily.isAchieved ? '0m' : formatDuration(summary.daily.remainingSeconds)}
              </strong>
            </span>
          </div>
        </section>

        {/* Weekly Goal Card */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B80F9]/15 text-[#8B80F9]">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
                  Weekly Study Goal
                </h2>
                <p className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Monday through Sunday in your local timezone
                </p>
              </div>
            </div>
            {summary.weekly.isAchieved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C58B]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Goal Achieved</span>
              </span>
            )}
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                Completed This Week
              </span>
              <p className="mt-1 font-mono-tabular text-3xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(summary.weekly.completedSeconds)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Completion</span>
              <p
                className={`mt-1 font-mono-tabular text-2xl font-bold ${
                  summary.weekly.isAchieved ? 'text-[#22C58B]' : 'text-[#8B80F9]'
                }`}
              >
                {summary.weekly.exactPercentage}%
              </p>
            </div>
          </div>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#E9EAF1] dark:bg-[#26293B]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${summary.weekly.percentage}%`,
                backgroundColor: summary.weekly.isAchieved ? '#22C58B' : '#8B80F9',
              }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#85899B] dark:text-[#9CA1B8]">
            <span>
              Weekly Target:{' '}
              <strong className="font-mono-tabular text-[#202438] dark:text-[#F1F3FA]">
                {formatMinutesReadable(goals.weeklyTargetMinutes)}
              </strong>
            </span>
            <span>
              Remaining:{' '}
              <strong className="font-mono-tabular text-[#202438] dark:text-[#F1F3FA]">
                {summary.weekly.isAchieved ? '0m' : formatDuration(summary.weekly.remainingSeconds)}
              </strong>
            </span>
          </div>
        </section>
      </div>

      {/* Weekly Day-by-Day Target Visualization */}
      <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
        <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
          Current Week Daily Breakdown
        </h3>
        <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
          Each day measured against your {formatMinutesReadable(goals.dailyTargetMinutes)} daily
          target
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {weeklyDays.map((day) => {
            const pct = Math.min(
              100,
              dailyTargetSeconds > 0 ? Math.round((day.totalSeconds / dailyTargetSeconds) * 100) : 0
            );
            const hit = day.totalSeconds >= dailyTargetSeconds;
            return (
              <div
                key={day.dateKey}
                className={`rounded-xl border p-3.5 ${
                  day.isToday
                    ? 'border-[#635BFF] bg-[#635BFF]/5 dark:bg-[#635BFF]/10'
                    : 'border-[#E9EAF1] bg-[#F7F8FC]/60 dark:border-[#26293B] dark:bg-[#0F111A]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-semibold ${
                      day.isToday ? 'text-[#635BFF]' : 'text-[#202438] dark:text-[#F1F3FA]'
                    }`}
                  >
                    {day.dayShort}
                  </span>
                  <span className="font-mono-tabular text-[#85899B] dark:text-[#9CA1B8]">
                    {pct}%
                  </span>
                </div>
                <p className="mt-2 font-mono-tabular text-base font-bold text-[#202438] dark:text-[#F1F3FA]">
                  {formatDuration(day.totalSeconds)}
                </p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E9EAF1] dark:bg-[#26293B]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: hit ? '#22C58B' : '#635BFF',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Edit Goals Form */}
      <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
        <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
          Configure Study Targets
        </h3>
        <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
          Break sessions are never counted toward study targets.
        </p>

        <form onSubmit={handleSave} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="daily-goal-input"
                className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]"
              >
                Daily Target (minutes)
              </label>
              <input
                id="daily-goal-input"
                type="number"
                min={5}
                max={1440}
                value={dailyInput}
                onChange={(e) => setDailyInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 font-mono-tabular text-sm text-[#202438] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[60, 120, 180, 240].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDailyInput(String(preset))}
                    className="rounded-lg border border-[#E9EAF1] px-2.5 py-1 text-xs font-medium text-[#85899B] transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#26293B] dark:text-[#9CA1B8]"
                  >
                    {formatMinutesReadable(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="weekly-goal-input"
                className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]"
              >
                Weekly Target (minutes)
              </label>
              <input
                id="weekly-goal-input"
                type="number"
                min={15}
                max={10080}
                value={weeklyInput}
                onChange={(e) => setWeeklyInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 font-mono-tabular text-sm text-[#202438] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[420, 840, 1260, 1680].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setWeeklyInput(String(preset))}
                    className="rounded-lg border border-[#E9EAF1] px-2.5 py-1 text-xs font-medium text-[#85899B] transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#26293B] dark:text-[#9CA1B8]"
                  >
                    {formatMinutesReadable(preset)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#F06565]/10 px-3.5 py-2.5 text-xs font-medium text-[#F06565]">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#635BFF] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#5249F5] whitespace-nowrap shrink-0"
            >
              Save Goals
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
