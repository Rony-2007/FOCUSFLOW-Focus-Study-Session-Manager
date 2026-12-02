import { AnalyticsTimeRange, StudyGoals, StudySession, Subject } from '../types';
import {
  addDaysToDateKey,
  formatShortDate,
  getLocalMonthBounds,
  getLocalWeekBounds,
  parseLocalDateKey,
  toLocalDateKey,
} from './formatters';

export interface SubjectBreakdownItem {
  subjectKey: string; // subjectId (or snapshot key)
  subjectId: string;
  name: string;
  color: string;
  totalSeconds: number;
  sessionCount: number;
  percentage: number;
  isDeleted: boolean;
}

export interface DailyChartPoint {
  dateKey: string;
  dayShort: string;
  dayLabel: string;
  totalSeconds: number;
  totalMinutes: number;
  sessionCount: number;
  isToday: boolean;
}

export interface HeatmapCell {
  dateKey: string;
  totalSeconds: number;
  sessionCount: number;
  subjects: string[];
  level: 0 | 1 | 2 | 3;
  isFuture: boolean;
}

export interface FocusHistoryResult {
  range: AnalyticsTimeRange;
  totalSeconds: number;
  totalSessions: number;
  activeDays: number;
  dailyAverageSeconds: number;
  subjectBreakdown: SubjectBreakdownItem[];
  mostStudiedSubject: SubjectBreakdownItem | null;
  leastStudiedSubject: SubjectBreakdownItem | null;
  dailyStackedSeries: Array<Record<string, string | number>>;
  weeklyComparisonSeries: Array<Record<string, string | number>>;
  seriesSubjects: Array<{ key: string; name: string; color: string; isDeleted: boolean }>;
}

export function getTotalStudySeconds(sessions: StudySession[]): number {
  return sessions.reduce((acc, s) => acc + Math.max(0, s.durationSeconds), 0);
}

export function getDailySessions(sessions: StudySession[], dateKey: string = toLocalDateKey()): StudySession[] {
  return sessions.filter((s) => s.date === dateKey);
}

export function getDailyStudySeconds(sessions: StudySession[], dateKey: string = toLocalDateKey()): number {
  return getTotalStudySeconds(getDailySessions(sessions, dateKey));
}

export function getWeeklySessions(sessions: StudySession[], referenceDate: Date = new Date()): StudySession[] {
  const { dateKeys } = getLocalWeekBounds(referenceDate);
  const keySet = new Set(dateKeys);
  return sessions.filter((s) => keySet.has(s.date));
}

export function getWeeklyStudySeconds(sessions: StudySession[], referenceDate: Date = new Date()): number {
  return getTotalStudySeconds(getWeeklySessions(sessions, referenceDate));
}

export function getMonthlySessions(sessions: StudySession[], referenceDate: Date = new Date()): StudySession[] {
  const { prefix } = getLocalMonthBounds(referenceDate);
  return sessions.filter((s) => s.date.startsWith(prefix));
}

export function getMonthlyStudySeconds(sessions: StudySession[], referenceDate: Date = new Date()): number {
  return getTotalStudySeconds(getMonthlySessions(sessions, referenceDate));
}

export function getAverageSessionSeconds(sessions: StudySession[]): number {
  if (sessions.length === 0) return 0;
  return Math.round(getTotalStudySeconds(sessions) / sessions.length);
}

export function getLongestSession(sessions: StudySession[]): StudySession | null {
  if (sessions.length === 0) return null;
  return sessions.reduce((best, curr) =>
    curr.durationSeconds > best.durationSeconds ? curr : best
  );
}

/**
 * Computes consecutive days with completed study activity ending today (or yesterday if today has no activity yet).
 */
export function getCurrentStudyStreak(sessions: StudySession[], referenceDate: Date = new Date()): number {
  if (sessions.length === 0) return 0;
  const activeDates = new Set(sessions.filter((s) => s.durationSeconds > 0).map((s) => s.date));
  if (activeDates.size === 0) return 0;

  const todayKey = toLocalDateKey(referenceDate);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);

  let cursorKey: string | null = null;
  if (activeDates.has(todayKey)) {
    cursorKey = todayKey;
  } else if (activeDates.has(yesterdayKey)) {
    cursorKey = yesterdayKey;
  } else {
    return 0;
  }

  let streak = 0;
  while (cursorKey && activeDates.has(cursorKey)) {
    streak += 1;
    cursorKey = addDaysToDateKey(cursorKey, -1);
  }
  return streak;
}

export function getGoalProgress(completedSeconds: number, targetMinutes: number): {
  targetSeconds: number;
  completedSeconds: number;
  remainingSeconds: number;
  percentage: number;
  exactPercentage: number;
  isAchieved: boolean;
} {
  const safeTargetMins = Math.max(1, targetMinutes);
  const targetSeconds = safeTargetMins * 60;
  const safeCompleted = Math.max(0, completedSeconds);
  const remainingSeconds = Math.max(0, targetSeconds - safeCompleted);
  const exactPercentage = Math.round((safeCompleted / targetSeconds) * 100);
  const percentage = Math.min(100, exactPercentage);
  return {
    targetSeconds,
    completedSeconds: safeCompleted,
    remainingSeconds,
    percentage,
    exactPercentage,
    isAchieved: safeCompleted >= targetSeconds,
  };
}

export function getSubjectBreakdown(
  sessions: StudySession[],
  subjects: Subject[]
): SubjectBreakdownItem[] {
  const activeMap = new Map(subjects.map((s) => [s.id, s]));
  const totals = new Map<
    string,
    {
      subjectId: string;
      name: string;
      color: string;
      totalSeconds: number;
      sessionCount: number;
      isDeleted: boolean;
    }
  >();

  for (const session of sessions) {
    const activeSubj = activeMap.get(session.subjectId);
    const key = session.subjectId;
    const existing = totals.get(key);
    const name = activeSubj ? activeSubj.name : session.subjectNameSnapshot;
    const color = activeSubj ? activeSubj.color : session.subjectColorSnapshot || '#85899B';
    const isDeleted = !activeSubj;

    if (existing) {
      existing.totalSeconds += session.durationSeconds;
      existing.sessionCount += 1;
    } else {
      totals.set(key, {
        subjectId: session.subjectId,
        name,
        color,
        totalSeconds: session.durationSeconds,
        sessionCount: 1,
        isDeleted,
      });
    }
  }

  const grandTotal = Array.from(totals.values()).reduce((acc, item) => acc + item.totalSeconds, 0);

  return Array.from(totals.entries())
    .map(([key, item]) => ({
      subjectKey: key,
      subjectId: item.subjectId,
      name: item.name,
      color: item.color,
      totalSeconds: item.totalSeconds,
      sessionCount: item.sessionCount,
      percentage: grandTotal > 0 ? Math.round((item.totalSeconds / grandTotal) * 1000) / 10 : 0,
      isDeleted: item.isDeleted,
    }))
    .sort((a, b) => b.totalSeconds - a.totalSeconds);
}

export function getWeeklyChartData(
  sessions: StudySession[],
  referenceDate: Date = new Date()
): DailyChartPoint[] {
  const { dateKeys } = getLocalWeekBounds(referenceDate);
  const todayKey = toLocalDateKey(referenceDate);
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const byDate = new Map<string, { seconds: number; count: number }>();
  for (const s of sessions) {
    const prev = byDate.get(s.date) ?? { seconds: 0, count: 0 };
    prev.seconds += s.durationSeconds;
    prev.count += 1;
    byDate.set(s.date, prev);
  }

  return dateKeys.map((dateKey, idx) => {
    const info = byDate.get(dateKey) ?? { seconds: 0, count: 0 };
    return {
      dateKey,
      dayShort: dayNames[idx],
      dayLabel: `${dayNames[idx]} (${formatShortDate(dateKey)})`,
      totalSeconds: info.seconds,
      totalMinutes: Math.round((info.seconds / 60) * 10) / 10,
      sessionCount: info.count,
      isToday: dateKey === todayKey,
    };
  });
}

export function getMostProductiveDayInWeek(weeklyChartData: DailyChartPoint[]): DailyChartPoint | null {
  const nonZero = weeklyChartData.filter((d) => d.totalSeconds > 0);
  if (nonZero.length === 0) return null;
  return nonZero.reduce((best, curr) => (curr.totalSeconds > best.totalSeconds ? curr : best));
}

export function getStudyHeatmapData(
  sessions: StudySession[],
  weeksCount: number = 16,
  referenceDate: Date = new Date()
): {
  weeks: HeatmapCell[][];
  maxSeconds: number;
} {
  const todayKey = toLocalDateKey(referenceDate);
  const { dateKeys: currentWeekKeys } = getLocalWeekBounds(referenceDate);
  const currentMondayKey = currentWeekKeys[0];
  const startMondayKey = addDaysToDateKey(currentMondayKey, -(weeksCount - 1) * 7);

  const byDate = new Map<string, { seconds: number; count: number; subjects: Set<string> }>();
  for (const s of sessions) {
    const existing = byDate.get(s.date) ?? { seconds: 0, count: 0, subjects: new Set<string>() };
    existing.seconds += s.durationSeconds;
    existing.count += 1;
    existing.subjects.add(s.subjectNameSnapshot);
    byDate.set(s.date, existing);
  }

  let maxSeconds = 0;
  for (const entry of byDate.values()) {
    if (entry.seconds > maxSeconds) maxSeconds = entry.seconds;
  }

  const weeks: HeatmapCell[][] = [];
  for (let w = 0; w < weeksCount; w++) {
    const weekCol: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const dateKey = addDaysToDateKey(startMondayKey, w * 7 + d);
      const isFuture = dateKey > todayKey;
      const entry = byDate.get(dateKey);
      const totalSeconds = entry?.seconds ?? 0;
      let level: 0 | 1 | 2 | 3 = 0;
      if (totalSeconds > 0) {
        if (totalSeconds >= 7200) {
          level = 3; // >= 2h
        } else if (totalSeconds >= 3000) {
          level = 2; // 50m - 2h
        } else {
          level = 1; // < 50m
        }
      }
      weekCol.push({
        dateKey,
        totalSeconds,
        sessionCount: entry?.count ?? 0,
        subjects: entry ? Array.from(entry.subjects) : [],
        level,
        isFuture,
      });
    }
    weeks.push(weekCol);
  }

  return { weeks, maxSeconds };
}

export function getFocusHistoryData(
  sessions: StudySession[],
  subjects: Subject[],
  range: AnalyticsTimeRange,
  referenceDate: Date = new Date()
): FocusHistoryResult {
  const todayKey = toLocalDateKey(referenceDate);

  let startKey: string;
  if (range === '7d') {
    startKey = addDaysToDateKey(todayKey, -6);
  } else if (range === '30d') {
    startKey = addDaysToDateKey(todayKey, -29);
  } else if (range === '90d') {
    startKey = addDaysToDateKey(todayKey, -89);
  } else {
    // 'all': start from earliest session or 29 days ago if empty
    if (sessions.length === 0) {
      startKey = addDaysToDateKey(todayKey, -6);
    } else {
      startKey = sessions.reduce(
        (min, s) => (s.date < min ? s.date : min),
        todayKey
      );
    }
  }

  const filteredSessions = sessions.filter((s) => s.date >= startKey && s.date <= todayKey);
  const totalSeconds = getTotalStudySeconds(filteredSessions);
  const totalSessions = filteredSessions.length;
  const activeDaysSet = new Set(filteredSessions.map((s) => s.date));
  const activeDays = activeDaysSet.size;

  // Total calendar days in range
  const startDateObj = parseLocalDateKey(startKey);
  const endDateObj = parseLocalDateKey(todayKey);
  const spanDays = Math.max(
    1,
    Math.round((endDateObj.getTime() - startDateObj.getTime()) / 86400000) + 1
  );
  const dailyAverageSeconds = Math.round(totalSeconds / spanDays);

  const subjectBreakdown = getSubjectBreakdown(filteredSessions, subjects);
  const mostStudiedSubject = subjectBreakdown.length > 0 ? subjectBreakdown[0] : null;
  let leastStudiedSubject: SubjectBreakdownItem | null = null;
  if (subjectBreakdown.length > 1) {
    leastStudiedSubject = subjectBreakdown[subjectBreakdown.length - 1];
  } else if (subjectBreakdown.length === 1) {
    const studiedId = subjectBreakdown[0].subjectId;
    const unstudiedActive = subjects.find((s) => s.id !== studiedId);
    if (unstudiedActive) {
      leastStudiedSubject = {
        subjectKey: unstudiedActive.id,
        subjectId: unstudiedActive.id,
        name: unstudiedActive.name,
        color: unstudiedActive.color,
        totalSeconds: 0,
        sessionCount: 0,
        percentage: 0,
        isDeleted: false,
      };
    }
  }

  // Determine series subjects (consistent order by total study time)
  const seriesSubjects = subjectBreakdown.map((sb) => ({
    key: `subj_${sb.subjectKey}`,
    name: sb.name,
    color: sb.color,
    isDeleted: sb.isDeleted,
    subjectKey: sb.subjectKey,
  }));

  // Build daily stacked bar series across the selected range
  const dailyStartKey = startKey;

  const dayList: string[] = [];
  let cursor = dailyStartKey;
  let guard = 0;
  while (cursor <= todayKey && guard < 1095) {
    dayList.push(cursor);
    cursor = addDaysToDateKey(cursor, 1);
    guard += 1;
  }

  const dailyBuckets = new Map<string, Map<string, number>>();
  for (const s of filteredSessions) {
    if (s.date < dailyStartKey) continue;
    let subjMap = dailyBuckets.get(s.date);
    if (!subjMap) {
      subjMap = new Map<string, number>();
      dailyBuckets.set(s.date, subjMap);
    }
    const key = `subj_${s.subjectId}`;
    subjMap.set(key, (subjMap.get(key) ?? 0) + s.durationSeconds);
  }

  const dailyStackedSeries = dayList.map((dateKey) => {
    const row: Record<string, string | number> = {
      dateKey,
      label: formatShortDate(dateKey),
      totalMinutes: 0,
    };
    const subjMap = dailyBuckets.get(dateKey);
    let totalDaySeconds = 0;
    for (const ss of seriesSubjects) {
      const secs = subjMap?.get(ss.key) ?? 0;
      totalDaySeconds += secs;
      row[ss.key] = Math.round((secs / 60) * 10) / 10;
    }
    row.totalMinutes = Math.round((totalDaySeconds / 60) * 10) / 10;
    return row;
  });

  // Weekly subject-wise comparison across weeks in range
  const weekBuckets = new Map<string, { label: string; map: Map<string, number> }>();
  for (const s of filteredSessions) {
    const d = parseLocalDateKey(s.date);
    const { dateKeys } = getLocalWeekBounds(d);
    const weekStart = dateKeys[0];
    let bucket = weekBuckets.get(weekStart);
    if (!bucket) {
      bucket = {
        label: `Wk ${formatShortDate(weekStart)}`,
        map: new Map<string, number>(),
      };
      weekBuckets.set(weekStart, bucket);
    }
    const key = `subj_${s.subjectId}`;
    bucket.map.set(key, (bucket.map.get(key) ?? 0) + s.durationSeconds);
  }

  const weeklyComparisonSeries = Array.from(weekBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, bucket]) => {
      const row: Record<string, string | number> = {
        weekStart,
        label: bucket.label,
        totalMinutes: 0,
      };
      let totalWeekSecs = 0;
      for (const ss of seriesSubjects) {
        const secs = bucket.map.get(ss.key) ?? 0;
        totalWeekSecs += secs;
        row[ss.key] = Math.round((secs / 60) * 10) / 10;
      }
      row.totalMinutes = Math.round((totalWeekSecs / 60) * 10) / 10;
      return row;
    });

  return {
    range,
    totalSeconds,
    totalSessions,
    activeDays,
    dailyAverageSeconds,
    subjectBreakdown,
    mostStudiedSubject,
    leastStudiedSubject,
    dailyStackedSeries,
    weeklyComparisonSeries,
    seriesSubjects: seriesSubjects.map(({ key, name, color, isDeleted }) => ({
      key,
      name,
      color,
      isDeleted,
    })),
  };
}

export function getGoalsSummary(sessions: StudySession[], goals: StudyGoals, referenceDate: Date = new Date()) {
  const dailyCompleted = getDailyStudySeconds(sessions, toLocalDateKey(referenceDate));
  const weeklyCompleted = getWeeklyStudySeconds(sessions, referenceDate);
  return {
    daily: getGoalProgress(dailyCompleted, goals.dailyTargetMinutes),
    weekly: getGoalProgress(weeklyCompleted, goals.weeklyTargetMinutes),
  };
}
