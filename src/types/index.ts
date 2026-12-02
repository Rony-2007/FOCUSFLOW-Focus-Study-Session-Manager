export type NavPage =
  | 'overview'
  | 'timer'
  | 'subjects'
  | 'history'
  | 'analytics'
  | 'goals'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export type TimerMode = 'focus' | 'short_break' | 'long_break';

export type TimerStatus = 'idle' | 'running' | 'paused';

export type AnalyticsTimeRange = '7d' | '30d' | '90d' | 'all';

export interface Subject {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  subjectNameSnapshot: string;
  subjectColorSnapshot: string;
  startTime: string;
  endTime: string;
  durationSeconds: number;
  date: string; // Local calendar date YYYY-MM-DD
  status: 'completed';
}

export interface TimerSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
}

export interface StudyGoals {
  dailyTargetMinutes: number;
  weeklyTargetMinutes: number;
}

export interface PersistedTimerState {
  activeSessionId: string;
  mode: TimerMode;
  status: TimerStatus;
  targetEndTime: number | null;
  remainingSeconds: number;
  plannedDurationSeconds: number;
  sessionStartedAt: string | null;
  selectedSubjectId: string | null;
  selectedSubjectNameSnapshot?: string | null;
  selectedSubjectColorSnapshot?: string | null;
  completedFocusInCycle: number;
  lastCompletedSessionId: string | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface FocusFlowExportData {
  schemaVersion: number;
  exportedAt: string;
  settings: TimerSettings;
  goals: StudyGoals;
  subjects: Subject[];
  sessions: StudySession[];
  theme?: ThemeMode;
}
