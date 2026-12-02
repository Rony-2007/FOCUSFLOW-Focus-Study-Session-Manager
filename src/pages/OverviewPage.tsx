import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Play,
  Target,
} from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import {
  getCurrentStudyStreak,
  getDailySessions,
  getDailyStudySeconds,
  getGoalProgress,
  getSubjectBreakdown,
} from '../utils/analytics';
import {
  formatDuration,
  formatLongHeaderDate,
  formatShortDate,
  formatTimeOfDay,
  toLocalDateKey,
} from '../utils/formatters';
import { EmptyState } from '../components/common/EmptyState';

export const OverviewPage: React.FC = () => {
  const { sessions, subjects, goals, setActivePage } = useFocusFlow();

  const todayKey = toLocalDateKey();
  const todaySessions = getDailySessions(sessions, todayKey);
  const todaySeconds = getDailyStudySeconds(sessions, todayKey);
  const dailyGoal = getGoalProgress(todaySeconds, goals.dailyTargetMinutes);
  const streak = getCurrentStudyStreak(sessions);
  const todaySubjects = getSubjectBreakdown(todaySessions, subjects);

  const recentSessions = [...sessions]
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 5);

  const activeSubjectMap = new Map(subjects.map((s) => [s.id, s]));
  const isFreshUser = subjects.length === 0 && sessions.length === 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E9EAF1] bg-white p-6 sm:flex-row sm:items-center dark:border-[#26293B] dark:bg-[#171926]">
        <div>
          <p className="text-xs font-medium text-[#85899B] dark:text-[#9CA1B8]">
            {formatLongHeaderDate()}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#202438] sm:text-3xl dark:text-[#F1F3FA]">
            {isFreshUser ? 'Welcome to FOCUSFLOW!' : 'Welcome back!'}
          </h2>
          <p className="mt-1 text-sm text-[#85899B] dark:text-[#9CA1B8]">
            {isFreshUser
              ? 'Your clean study workspace is ready. Small focused steps lead to big achievements.'
              : 'Small focused steps lead to big achievements.'}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {isFreshUser && (
            <button
              type="button"
              onClick={() => setActivePage('subjects')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E9EAF1] px-4 py-2.5 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap shrink-0 dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
            >
              <span>Create First Subject</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActivePage('timer')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#635BFF] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#5249F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Focus Session</span>
          </button>
        </div>
      </section>

      {isFreshUser && (
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
            Get started in 3 simple steps
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => setActivePage('subjects')}
              className="rounded-xl border border-[#E9EAF1] bg-[#F7F8FC]/70 p-4 text-left transition-colors hover:border-[#635BFF]/40 dark:border-[#26293B] dark:bg-[#0F111A]"
            >
              <span className="text-xs font-semibold text-[#635BFF]">01. Add a Subject</span>
              <p className="mt-1 text-sm font-medium text-[#202438] dark:text-[#F1F3FA]">
                Organize your courses
              </p>
              <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
                Create subjects with custom colors to track where your study time goes.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('goals')}
              className="rounded-xl border border-[#E9EAF1] bg-[#F7F8FC]/70 p-4 text-left transition-colors hover:border-[#635BFF]/40 dark:border-[#26293B] dark:bg-[#0F111A]"
            >
              <span className="text-xs font-semibold text-[#635BFF]">02. Set Study Goals</span>
              <p className="mt-1 text-sm font-medium text-[#202438] dark:text-[#F1F3FA]">
                Define daily &amp; weekly targets
              </p>
              <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
                Customize your daily and weekly study targets to match your schedule.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('timer')}
              className="rounded-xl border border-[#E9EAF1] bg-[#F7F8FC]/70 p-4 text-left transition-colors hover:border-[#635BFF]/40 dark:border-[#26293B] dark:bg-[#0F111A]"
            >
              <span className="text-xs font-semibold text-[#635BFF]">03. Start Focusing</span>
              <p className="mt-1 text-sm font-medium text-[#202438] dark:text-[#F1F3FA]">
                Run a Pomodoro session
              </p>
              <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
                Complete your first focus block to unlock charts, streaks, and analytics.
              </p>
            </button>
          </div>
        </section>
      )}

      {/* Four Productivity Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Productivity summary">
        <div className="rounded-2xl border border-[#E9EAF1] bg-white p-5 transition-colors hover:border-[#635BFF]/30 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#85899B] dark:text-[#9CA1B8]">
              Total Study Time Today
            </span>
            <Clock className="h-4.5 w-4.5 text-[#635BFF]" />
          </div>
          <p className="mt-3 font-mono-tabular text-2xl font-bold text-[#202438] dark:text-[#F1F3FA]">
            {formatDuration(todaySeconds)}
          </p>
          <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Completed focus duration
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9EAF1] bg-white p-5 transition-colors hover:border-[#635BFF]/30 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#85899B] dark:text-[#9CA1B8]">
              Focus Sessions
            </span>
            <Layers className="h-4.5 w-4.5 text-[#8B80F9]" />
          </div>
          <p className="mt-3 font-mono-tabular text-2xl font-bold text-[#202438] dark:text-[#F1F3FA]">
            {todaySessions.length}
          </p>
          <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Completed sessions today
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9EAF1] bg-white p-5 transition-colors hover:border-[#635BFF]/30 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#85899B] dark:text-[#9CA1B8]">
              Daily Goal Progress
            </span>
            <Target className="h-4.5 w-4.5 text-[#22C58B]" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono-tabular text-2xl font-bold text-[#202438] dark:text-[#F1F3FA]">
              {dailyGoal.exactPercentage}%
            </p>
            <span className="font-mono-tabular text-xs text-[#85899B] dark:text-[#9CA1B8]">
              {formatDuration(todaySeconds)} / {formatDuration(goals.dailyTargetMinutes * 60)}
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E9EAF1] dark:bg-[#26293B]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${dailyGoal.percentage}%`,
                backgroundColor: dailyGoal.isAchieved ? '#22C58B' : '#635BFF',
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9EAF1] bg-white p-5 transition-colors hover:border-[#635BFF]/30 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#85899B] dark:text-[#9CA1B8]">
              Current Study Streak
            </span>
            <Flame className="h-4.5 w-4.5 text-[#F4B740]" />
          </div>
          <p className="mt-3 font-mono-tabular text-2xl font-bold text-[#202438] dark:text-[#F1F3FA]">
            {streak} {streak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            {streak > 0 ? 'Consecutive days with focus' : 'Complete a session to start'}
          </p>
        </div>
      </section>

      {/* Main Two-Column Section: Today's Focus + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Focus Breakdown */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 lg:col-span-5 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
              Today&apos;s Focus
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('goals')}
              className="text-xs font-medium text-[#635BFF] hover:underline whitespace-nowrap"
            >
              Adjust Goal
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-b border-[#E9EAF1] pb-5 dark:border-[#26293B]">
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Total Studied</span>
              <p className="mt-1 font-mono-tabular text-lg font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(todaySeconds)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Pomodoros Done</span>
              <p className="mt-1 font-mono-tabular text-lg font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {todaySessions.length}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Remaining to Goal</span>
              <p className="mt-1 font-mono-tabular text-lg font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {dailyGoal.isAchieved ? 'Goal met' : formatDuration(dailyGoal.remainingSeconds)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Daily Progress</span>
              <p className="mt-1 font-mono-tabular text-lg font-semibold text-[#635BFF]">
                {dailyGoal.exactPercentage}%
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="text-xs font-medium text-[#85899B] dark:text-[#9CA1B8]">
              Subjects Studied Today
            </h4>
            {todaySubjects.length === 0 ? (
              <p className="mt-3 text-sm text-[#85899B] dark:text-[#9CA1B8]">
                No focus sessions completed yet today.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {todaySubjects.map((item) => (
                  <div key={item.subjectKey} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate font-medium text-[#202438] dark:text-[#F1F3FA]">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-mono-tabular shrink-0 text-xs text-[#85899B] dark:text-[#9CA1B8]">
                        {formatDuration(item.totalSeconds)} · {item.percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F7F8FC] dark:bg-[#0F111A]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 lg:col-span-7 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
              Recent Activity
            </h3>
            {sessions.length > 0 && (
              <button
                type="button"
                onClick={() => setActivePage('history')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#635BFF] hover:underline whitespace-nowrap shrink-0"
              >
                <span>View Complete History</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {recentSessions.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={Clock}
                title="No study sessions recorded yet"
                description="Start your first focus session to track your study hours, build your streak, and unlock productivity insights."
                actionLabel="Start Your First Focus Session"
                onAction={() => setActivePage('timer')}
                secondaryActionLabel={subjects.length === 0 ? 'Add a Subject' : undefined}
                onSecondaryAction={
                  subjects.length === 0 ? () => setActivePage('subjects') : undefined
                }
              />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E9EAF1] text-xs font-medium text-[#85899B] dark:border-[#26293B] dark:text-[#9CA1B8]">
                    <th className="py-2.5 pr-4 font-medium">Subject</th>
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 pr-4 font-medium">Start Time</th>
                    <th className="py-2.5 pr-4 text-right font-medium">Duration</th>
                    <th className="py-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9EAF1] dark:divide-[#26293B]">
                  {recentSessions.map((session) => {
                    const activeSubject = activeSubjectMap.get(session.subjectId);
                    const isDeletedSubject = !activeSubject;
                    const displayColor = activeSubject?.color ?? session.subjectColorSnapshot;
                    return (
                      <tr
                        key={session.id}
                        className="transition-colors hover:bg-[#F7F8FC]/60 dark:hover:bg-[#0F111A]/40"
                      >
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                              style={{ backgroundColor: displayColor }}
                            />
                            <span className="font-medium text-[#202438] dark:text-[#F1F3FA]">
                              {session.subjectNameSnapshot}
                              {isDeletedSubject && (
                                <span className="ml-1.5 text-xs font-normal text-[#85899B]">
                                  (Deleted)
                                </span>
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-[#85899B] whitespace-nowrap dark:text-[#9CA1B8]">
                          {formatShortDate(session.date)}
                        </td>
                        <td className="py-3 pr-4 font-mono-tabular text-xs text-[#85899B] whitespace-nowrap dark:text-[#9CA1B8]">
                          {formatTimeOfDay(session.startTime)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono-tabular font-medium text-[#202438] whitespace-nowrap dark:text-[#F1F3FA]">
                          {formatDuration(session.durationSeconds)}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#22C58B]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Completed</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
