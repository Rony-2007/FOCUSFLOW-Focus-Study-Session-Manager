import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { AnalyticsTimeRange } from '../types';
import {
  getAverageSessionSeconds,
  getDailySessions,
  getDailyStudySeconds,
  getFocusHistoryData,
  getLongestSession,
  getMostProductiveDayInWeek,
  getSubjectBreakdown,
  getWeeklyChartData,
  getWeeklySessions,
  getWeeklyStudySeconds,
} from '../utils/analytics';
import { formatDuration, toLocalDateKey } from '../utils/formatters';
import { ActivityHeatmap } from '../components/analytics/ActivityHeatmap';
import { EmptyState } from '../components/common/EmptyState';

const TIME_RANGES: Array<{ id: AnalyticsTimeRange; label: string }> = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
];

export const AnalyticsPage: React.FC = () => {
  const { sessions, subjects, theme, setActivePage } = useFocusFlow();
  const [range, setRange] = useState<AnalyticsTimeRange>('30d');

  const isDark = theme === 'dark';
  const axisTickColor = isDark ? '#9CA1B8' : '#85899B';
  const gridColor = isDark ? '#26293B' : '#E9EAF1';
  const tooltipBg = isDark ? '#171926' : '#FFFFFF';
  const tooltipBorder = isDark ? '#26293B' : '#E9EAF1';
  const tooltipText = isDark ? '#F1F3FA' : '#202438';

  const todayKey = toLocalDateKey();

  // C. Daily focus statistics
  const todaySessions = useMemo(() => getDailySessions(sessions, todayKey), [sessions, todayKey]);
  const todaySeconds = useMemo(() => getDailyStudySeconds(sessions, todayKey), [sessions, todayKey]);
  const todayAvgSeconds = useMemo(() => getAverageSessionSeconds(todaySessions), [todaySessions]);
  const todayLongest = useMemo(() => getLongestSession(todaySessions), [todaySessions]);
  const todaySubjects = useMemo(
    () => getSubjectBreakdown(todaySessions, subjects),
    [todaySessions, subjects]
  );

  // A & D. Weekly chart & statistics
  const weeklyChartData = useMemo(() => getWeeklyChartData(sessions), [sessions]);
  const weeklySessions = useMemo(() => getWeeklySessions(sessions), [sessions]);
  const weeklySeconds = useMemo(() => getWeeklyStudySeconds(sessions), [sessions]);
  const weeklyDailyAvg = Math.round(weeklySeconds / 7);
  const mostProductiveDay = useMemo(
    () => getMostProductiveDayInWeek(weeklyChartData),
    [weeklyChartData]
  );
  const weeklySubjects = useMemo(
    () => getSubjectBreakdown(weeklySessions, subjects),
    [weeklySessions, subjects]
  );

  // B. Overall subject distribution
  const overallSubjectDistribution = useMemo(
    () => getSubjectBreakdown(sessions, subjects),
    [sessions, subjects]
  );

  // F. Special Focus History Dashboard
  const focusHistory = useMemo(
    () => getFocusHistoryData(sessions, subjects, range),
    [sessions, subjects, range]
  );

  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Complete a study session to see your analytics"
        description="Your weekly trends, subject distribution donut chart, study heatmap, and focus history dashboard will populate automatically once you finish a focus session."
        actionLabel="Go to Focus Timer"
        onAction={() => setActivePage('timer')}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Section C & D: Daily and Weekly Statistics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* C. Daily Focus Statistics */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <h2 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
            Daily Focus Statistics
          </h2>
          <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Summary of today&apos;s completed study activity
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Focus Time Today</span>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(todaySeconds)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Completed Sessions</span>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {todaySessions.length}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Average Session</span>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(todayAvgSeconds)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Longest Session</span>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {todayLongest ? formatDuration(todayLongest.durationSeconds) : '0m'}
              </p>
            </div>
            <div className="col-span-2">
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                Most Studied Subject Today
              </span>
              <p className="mt-1 truncate text-base font-semibold text-[#635BFF]">
                {todaySubjects.length > 0
                  ? `${todaySubjects[0].name} (${formatDuration(todaySubjects[0].totalSeconds)})`
                  : 'None yet'}
              </p>
            </div>
          </div>
        </section>

        {/* D. Weekly Statistics */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <h2 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
            Weekly Statistics
          </h2>
          <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Monday through Sunday performance overview
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Weekly Study Time</span>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(weeklySeconds)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Total Sessions</span>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {weeklySessions.length}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Daily Average</span>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(weeklyDailyAvg)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Most Productive Day</span>
              <p className="mt-1 text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {mostProductiveDay
                  ? `${mostProductiveDay.dayShort} (${formatDuration(mostProductiveDay.totalSeconds)})`
                  : 'No data'}
              </p>
            </div>
            <div className="col-span-2">
              <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                Most Studied Subject
              </span>
              <p className="mt-1 truncate text-base font-semibold text-[#22C58B]">
                {weeklySubjects.length > 0
                  ? `${weeklySubjects[0].name} (${formatDuration(weeklySubjects[0].totalSeconds)})`
                  : 'None yet'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Section A & B: Weekly Productivity Bar Chart + Subject Distribution Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* A. Weekly Productivity Chart */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 lg:col-span-7 dark:border-[#26293B] dark:bg-[#171926]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
                Weekly Productivity
              </h3>
              <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
                Study duration in minutes for Monday through Sunday (today highlighted)
              </p>
            </div>
          </div>

          {weeklySeconds === 0 ? (
            <div className="flex h-[260px] items-center justify-center text-sm text-[#85899B] dark:text-[#9CA1B8]">
              No completed study sessions recorded for this week yet.
            </div>
          ) : (
            <div className="mt-5 h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis
                    dataKey="dayShort"
                    tick={{ fill: axisTickColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: axisTickColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit="m"
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(99,91,255,0.05)' }}
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '12px',
                      color: tooltipText,
                      fontSize: '12px',
                    }}
                    formatter={(value) => {
                      const mins = Number(value) || 0;
                      return [`${formatDuration(Math.round(mins * 60))} (${mins} min)`, 'Studied'];
                    }}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.dayLabel ?? ''
                    }
                  />
                  <Bar dataKey="totalMinutes" radius={[6, 6, 0, 0]} maxBarSize={44}>
                    {weeklyChartData.map((entry) => (
                      <Cell
                        key={entry.dateKey}
                        fill={entry.isToday ? '#635BFF' : isDark ? '#4F499E' : '#C5C0FA'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* B. Subject-wise Study Distribution Donut */}
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 lg:col-span-5 dark:border-[#26293B] dark:bg-[#171926]">
          <h3 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
            Subject-Wise Distribution
          </h3>
          <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Share of total focus time across all subjects
          </p>

          <div className="mt-4 h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={overallSubjectDistribution}
                  dataKey="totalSeconds"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {overallSubjectDistribution.map((entry) => (
                    <Cell key={entry.subjectKey} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '12px',
                    color: tooltipText,
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [
                    formatDuration(Number(value) || 0),
                    String(name),
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 max-h-[140px] space-y-2 overflow-y-auto pr-1">
            {overallSubjectDistribution.map((item) => (
              <div key={item.subjectKey} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-medium text-[#202438] dark:text-[#F1F3FA]">
                    {item.name}
                    {item.isDeleted ? ' (Deleted)' : ''}
                  </span>
                </div>
                <span className="font-mono-tabular shrink-0 text-[#85899B] dark:text-[#9CA1B8]">
                  {formatDuration(item.totalSeconds)} · {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Section E: Study Activity Heatmap */}
      <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
        <ActivityHeatmap sessions={sessions} />
      </section>

      {/* Section F: SPECIAL FEATURE — Focus History Dashboard */}
      <section className="space-y-6 rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E9EAF1] pb-5 sm:flex-row sm:items-center dark:border-[#26293B]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#202438] dark:text-[#F1F3FA]">
              Focus History Dashboard
            </h2>
            <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
              Deep breakdown of time invested per subject across your chosen timeframe
            </p>
          </div>

          <div
            className="inline-flex flex-wrap rounded-xl bg-[#F7F8FC] p-1 dark:bg-[#0F111A]"
            role="group"
            aria-label="Focus history time range"
          >
            {TIME_RANGES.map((item) => {
              const active = range === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRange(item.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#635BFF] text-white'
                      : 'text-[#85899B] hover:text-[#202438] dark:text-[#9CA1B8] dark:hover:text-[#F1F3FA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary Metrics for Selected Range */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#E9EAF1] bg-[#F7F8FC]/60 p-4 dark:border-[#26293B] dark:bg-[#0F111A]">
            <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Total Focus Time</span>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#202438] dark:text-[#F1F3FA]">
              {formatDuration(focusHistory.totalSeconds)}
            </p>
            <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
              {focusHistory.totalSessions} sessions · {focusHistory.activeDays} active days
            </p>
          </div>

          <div className="rounded-xl border border-[#E9EAF1] bg-[#F7F8FC]/60 p-4 dark:border-[#26293B] dark:bg-[#0F111A]">
            <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Daily Average</span>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#202438] dark:text-[#F1F3FA]">
              {formatDuration(focusHistory.dailyAverageSeconds)}
            </p>
            <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
              Average per calendar day
            </p>
          </div>

          <div className="rounded-xl border border-[#E9EAF1] bg-[#F7F8FC]/60 p-4 dark:border-[#26293B] dark:bg-[#0F111A]">
            <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">Most Studied Subject</span>
            <p className="mt-1 truncate font-display text-lg font-bold text-[#22C58B]">
              {focusHistory.mostStudiedSubject ? focusHistory.mostStudiedSubject.name : 'No data'}
            </p>
            <p className="mt-1 font-mono-tabular text-xs text-[#85899B] dark:text-[#9CA1B8]">
              {focusHistory.mostStudiedSubject
                ? `${formatDuration(focusHistory.mostStudiedSubject.totalSeconds)} · ${
                    focusHistory.mostStudiedSubject.percentage
                  }%`
                : '—'}
            </p>
          </div>

          <div className="rounded-xl border border-[#E9EAF1] bg-[#F7F8FC]/60 p-4 dark:border-[#26293B] dark:bg-[#0F111A]">
            <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
              Least Studied Subject
            </span>
            <p className="mt-1 truncate font-display text-lg font-bold text-[#F4B740]">
              {focusHistory.leastStudiedSubject
                ? focusHistory.leastStudiedSubject.name
                : focusHistory.mostStudiedSubject
                ? 'Only 1 subject'
                : 'No data'}
            </p>
            <p className="mt-1 font-mono-tabular text-xs text-[#85899B] dark:text-[#9CA1B8]">
              {focusHistory.leastStudiedSubject
                ? `${formatDuration(focusHistory.leastStudiedSubject.totalSeconds)} · ${
                    focusHistory.leastStudiedSubject.percentage
                  }%`
                : 'Add another subject to compare'}
            </p>
          </div>
        </div>

        {focusHistory.totalSessions === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E9EAF1] py-10 text-center text-sm text-[#85899B] dark:border-[#26293B] dark:text-[#9CA1B8]">
            No study activity found in this timeframe. Try expanding the range or completing a new
            focus session.
          </div>
        ) : (
          <>
            {/* Daily Subject-Wise Stacked Bar Chart */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                    Daily Subject-Wise Activity (Stacked)
                  </h3>
                  <p className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                    Minutes studied per day divided by subject
                  </p>
                </div>
              </div>

              {/* Custom wrapping legend so many subjects remain crisp and readable */}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                {focusHistory.seriesSubjects.map((ss) => (
                  <div key={ss.key} className="flex items-center gap-1.5 text-xs">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                      style={{ backgroundColor: ss.color }}
                    />
                    <span className="text-[#202438] dark:text-[#F1F3FA]">
                      {ss.name}
                      {ss.isDeleted ? ' (Deleted)' : ''}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={focusHistory.dailyStackedSeries}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: axisTickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={18}
                    />
                    <YAxis
                      tick={{ fill: axisTickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      unit="m"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '12px',
                        color: tooltipText,
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => {
                        const mins = Number(value) || 0;
                        if (mins === 0) return [null, null];
                        return [`${formatDuration(Math.round(mins * 60))} (${mins}m)`, String(name)];
                      }}
                    />
                    {focusHistory.seriesSubjects.map((ss) => (
                      <Bar
                        key={ss.key}
                        dataKey={ss.key}
                        name={ss.name}
                        stackId="subjects"
                        fill={ss.color}
                        maxBarSize={36}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly Subject Comparison & Historical Study Trend */}
            <div className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-2">
              {/* Weekly Subject-Wise Comparison */}
              <div>
                <h3 className="font-display text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                  Weekly Subject-Wise Comparison
                </h3>
                <p className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Subject focus distribution grouped by week
                </p>

                <div className="mt-4 h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={focusHistory.weeklyComparisonSeries}
                      margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: axisTickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: axisTickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        unit="m"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tooltipBg,
                          borderColor: tooltipBorder,
                          borderRadius: '12px',
                          color: tooltipText,
                          fontSize: '12px',
                        }}
                        formatter={(value, name) => {
                          const mins = Number(value) || 0;
                          if (mins === 0) return [null, null];
                          return [`${formatDuration(Math.round(mins * 60))}`, String(name)];
                        }}
                      />
                      {focusHistory.seriesSubjects.map((ss) => (
                        <Bar
                          key={ss.key}
                          dataKey={ss.key}
                          name={ss.name}
                          stackId="weekly"
                          fill={ss.color}
                          maxBarSize={42}
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Historical Study Trend */}
              <div>
                <h3 className="font-display text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                  Historical Study Trend
                </h3>
                <p className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Total daily study minutes over the selected range
                </p>

                <div className="mt-4 h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={focusHistory.dailyStackedSeries}
                      margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="focusTrendFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#635BFF" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#635BFF" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: axisTickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={18}
                      />
                      <YAxis
                        tick={{ fill: axisTickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        unit="m"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tooltipBg,
                          borderColor: tooltipBorder,
                          borderRadius: '12px',
                          color: tooltipText,
                          fontSize: '12px',
                        }}
                        formatter={(value) => [
                          `${formatDuration(Math.round((Number(value) || 0) * 60))}`,
                          'Total Study',
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="totalMinutes"
                        stroke="#635BFF"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#focusTrendFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Subject-wise Total Time & Percentage Table */}
            <div className="pt-2">
              <h3 className="font-display text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                Subject-Wise Breakdown ({TIME_RANGES.find((t) => t.id === range)?.label})
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[460px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E9EAF1] text-xs font-medium text-[#85899B] dark:border-[#26293B] dark:text-[#9CA1B8]">
                      <th className="py-2.5 pr-4 font-medium">Subject</th>
                      <th className="py-2.5 pr-4 text-right font-medium">Sessions</th>
                      <th className="py-2.5 pr-4 text-right font-medium">Total Time</th>
                      <th className="py-2.5 text-right font-medium">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9EAF1] dark:divide-[#26293B]">
                    {focusHistory.subjectBreakdown.map((sb) => (
                      <tr key={sb.subjectKey}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                              style={{ backgroundColor: sb.color }}
                            />
                            <span className="font-medium text-[#202438] dark:text-[#F1F3FA]">
                              {sb.name}
                              {sb.isDeleted ? ' (Deleted)' : ''}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-right font-mono-tabular text-[#85899B] dark:text-[#9CA1B8]">
                          {sb.sessionCount}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono-tabular font-semibold text-[#202438] dark:text-[#F1F3FA]">
                          {formatDuration(sb.totalSeconds)}
                        </td>
                        <td className="py-3 text-right font-mono-tabular text-[#635BFF] font-medium">
                          {sb.percentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
