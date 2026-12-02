import {
  FocusFlowExportData,
  PersistedTimerState,
  StudyGoals,
  StudySession,
  Subject,
  ThemeMode,
  TimerSettings,
} from '../types';
import { addDaysToDateKey, generateId, toLocalDateKey } from '../utils/formatters';

export const STORAGE_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  SCHEMA_VERSION: 'focusflow_schema_version',
  SETTINGS: 'focusflow_settings',
  SUBJECTS: 'focusflow_subjects',
  SESSIONS: 'focusflow_sessions',
  GOALS: 'focusflow_goals',
  TIMER_STATE: 'focusflow_timer_state',
  THEME: 'focusflow_theme',
  DEMO_MODE: 'focusflow_demo_mode',
} as const;

export const SUBJECT_COLOR_PALETTE: string[] = [
  '#635BFF',
  '#22C58B',
  '#F4B740',
  '#F06565',
  '#0EA5E9',
  '#EC4899',
  '#8B80F9',
  '#14B8A6',
  '#F97316',
  '#64748B',
];

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
};

export const DEFAULT_GOALS: StudyGoals = {
  dailyTargetMinutes: 120,
  weeklyTargetMinutes: 840,
};

export const DEFAULT_THEME: ThemeMode = 'light';

export function createDefaultTimerState(settings: TimerSettings = DEFAULT_SETTINGS): PersistedTimerState {
  const focusSeconds = settings.focusMinutes * 60;
  return {
    activeSessionId: generateId(),
    mode: 'focus',
    status: 'idle',
    targetEndTime: null,
    remainingSeconds: focusSeconds,
    plannedDurationSeconds: focusSeconds,
    sessionStartedAt: null,
    selectedSubjectId: null,
    selectedSubjectNameSnapshot: null,
    selectedSubjectColorSnapshot: null,
    completedFocusInCycle: 0,
    lastCompletedSessionId: null,
  };
}

export interface StorageResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__focusflow_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function readStorage<T>(key: string, fallback: T, validate?: (val: unknown) => val is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): StorageResult<T> {
  try {
    const serialized = JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    window.localStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, String(STORAGE_SCHEMA_VERSION));
    return { ok: true, data: value };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage is full. Please export and clear older records to free space.'
        : 'Unable to save to browser LocalStorage. Check browser privacy or storage settings.',
    };
  }
}

// Type guards & validators
export function isValidSettings(val: unknown): val is TimerSettings {
  if (!val || typeof val !== 'object') return false;
  const v = val as Record<string, unknown>;
  return (
    typeof v.focusMinutes === 'number' &&
    Number.isFinite(v.focusMinutes) &&
    v.focusMinutes >= 1 &&
    v.focusMinutes <= 180 &&
    typeof v.shortBreakMinutes === 'number' &&
    Number.isFinite(v.shortBreakMinutes) &&
    v.shortBreakMinutes >= 1 &&
    v.shortBreakMinutes <= 60 &&
    typeof v.longBreakMinutes === 'number' &&
    Number.isFinite(v.longBreakMinutes) &&
    v.longBreakMinutes >= 1 &&
    v.longBreakMinutes <= 90 &&
    typeof v.longBreakInterval === 'number' &&
    Number.isFinite(v.longBreakInterval) &&
    v.longBreakInterval >= 1 &&
    v.longBreakInterval <= 12 &&
    typeof v.autoStartBreaks === 'boolean' &&
    typeof v.autoStartFocus === 'boolean' &&
    typeof v.soundEnabled === 'boolean'
  );
}

export function isValidGoals(val: unknown): val is StudyGoals {
  if (!val || typeof val !== 'object') return false;
  const v = val as Record<string, unknown>;
  return (
    typeof v.dailyTargetMinutes === 'number' &&
    Number.isFinite(v.dailyTargetMinutes) &&
    v.dailyTargetMinutes >= 5 &&
    v.dailyTargetMinutes <= 1440 &&
    typeof v.weeklyTargetMinutes === 'number' &&
    Number.isFinite(v.weeklyTargetMinutes) &&
    v.weeklyTargetMinutes >= 15 &&
    v.weeklyTargetMinutes <= 10080
  );
}

export function isValidSubject(val: unknown): val is Subject {
  if (!val || typeof val !== 'object') return false;
  const v = val as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    v.id.trim().length > 0 &&
    typeof v.name === 'string' &&
    v.name.trim().length > 0 &&
    (v.description === undefined || typeof v.description === 'string') &&
    typeof v.color === 'string' &&
    v.color.trim().length > 0 &&
    typeof v.createdAt === 'string' &&
    !Number.isNaN(new Date(v.createdAt).getTime())
  );
}

export function isValidSubjectArray(val: unknown): val is Subject[] {
  return Array.isArray(val) && val.every(isValidSubject);
}

export function isValidSession(val: unknown): val is StudySession {
  if (!val || typeof val !== 'object') return false;
  const v = val as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    v.id.trim().length > 0 &&
    typeof v.subjectId === 'string' &&
    typeof v.subjectNameSnapshot === 'string' &&
    v.subjectNameSnapshot.trim().length > 0 &&
    typeof v.subjectColorSnapshot === 'string' &&
    typeof v.startTime === 'string' &&
    !Number.isNaN(new Date(v.startTime).getTime()) &&
    typeof v.endTime === 'string' &&
    !Number.isNaN(new Date(v.endTime).getTime()) &&
    typeof v.durationSeconds === 'number' &&
    Number.isFinite(v.durationSeconds) &&
    v.durationSeconds > 0 &&
    v.durationSeconds <= 86400 &&
    typeof v.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(v.date) &&
    v.status === 'completed'
  );
}

export function isValidSessionArray(val: unknown): val is StudySession[] {
  return Array.isArray(val) && val.every(isValidSession);
}

export function isValidTimerState(val: unknown): val is PersistedTimerState {
  if (!val || typeof val !== 'object') return false;
  const v = val as Record<string, unknown>;
  const validMode = v.mode === 'focus' || v.mode === 'short_break' || v.mode === 'long_break';
  const validStatus = v.status === 'idle' || v.status === 'running' || v.status === 'paused';
  return (
    typeof v.activeSessionId === 'string' &&
    validMode &&
    validStatus &&
    (v.targetEndTime === null || (typeof v.targetEndTime === 'number' && Number.isFinite(v.targetEndTime))) &&
    typeof v.remainingSeconds === 'number' &&
    Number.isFinite(v.remainingSeconds) &&
    v.remainingSeconds >= 0 &&
    typeof v.plannedDurationSeconds === 'number' &&
    Number.isFinite(v.plannedDurationSeconds) &&
    v.plannedDurationSeconds > 0 &&
    (v.sessionStartedAt === null || typeof v.sessionStartedAt === 'string') &&
    (v.selectedSubjectId === null || typeof v.selectedSubjectId === 'string') &&
    typeof v.completedFocusInCycle === 'number' &&
    Number.isFinite(v.completedFocusInCycle) &&
    (v.lastCompletedSessionId === null || typeof v.lastCompletedSessionId === 'string')
  );
}

export function isValidTheme(val: unknown): val is ThemeMode {
  return val === 'light' || val === 'dark';
}

export function validateImportedPayload(
  raw: unknown
): { valid: true; data: FocusFlowExportData } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid JSON file: root must be an object.' };
  }
  const obj = raw as Record<string, unknown>;

  if (typeof obj.schemaVersion !== 'number' || !Number.isInteger(obj.schemaVersion) || obj.schemaVersion < 1) {
    return { valid: false, error: 'Missing or invalid schemaVersion field.' };
  }
  if (!isValidSettings(obj.settings)) {
    return { valid: false, error: 'Invalid timer settings structure in imported file.' };
  }
  if (!isValidGoals(obj.goals)) {
    return { valid: false, error: 'Invalid goals configuration in imported file.' };
  }
  if (!isValidSubjectArray(obj.subjects)) {
    return { valid: false, error: 'Invalid subjects list in imported file.' };
  }
  if (!isValidSessionArray(obj.sessions)) {
    return { valid: false, error: 'Invalid study sessions list in imported file.' };
  }

  // Deduplicate session IDs safely
  const seenIds = new Set<string>();
  const uniqueSessions: StudySession[] = [];
  for (const s of obj.sessions) {
    if (!seenIds.has(s.id)) {
      seenIds.add(s.id);
      uniqueSessions.push(s);
    }
  }

  const theme: ThemeMode | undefined = isValidTheme(obj.theme) ? obj.theme : undefined;

  return {
    valid: true,
    data: {
      schemaVersion: obj.schemaVersion,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      settings: obj.settings,
      goals: obj.goals,
      subjects: obj.subjects,
      sessions: uniqueSessions,
      theme,
    },
  };
}

export function exportSessionsToCSV(sessions: StudySession[], subjects: Subject[]): string {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const escapeCSV = (val: string | number) => {
    const str = String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headers = [
    'Session ID',
    'Date',
    'Start Time',
    'End Time',
    'Subject',
    'Subject Status',
    'Duration (Seconds)',
    'Duration (Minutes)',
    'Status',
  ];

  const sorted = [...sessions].sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );

  const rows = sorted.map((session) => {
    const exists = subjectMap.has(session.subjectId);
    const startLocal = new Date(session.startTime).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const endLocal = new Date(session.endTime).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return [
      escapeCSV(session.id),
      escapeCSV(session.date),
      escapeCSV(startLocal),
      escapeCSV(endLocal),
      escapeCSV(session.subjectNameSnapshot),
      escapeCSV(exists ? 'Active' : 'Deleted'),
      escapeCSV(session.durationSeconds),
      escapeCSV((session.durationSeconds / 60).toFixed(1)),
      escapeCSV(session.status),
    ].join(',');
  });

  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

/**
 * Generates an optional, clearly-labelled demo dataset on explicit user request.
 * Never loaded automatically on initial boot.
 */
export function buildDemoDataset(): {
  subjects: Subject[];
  sessions: StudySession[];
  goals: StudyGoals;
} {
  const now = new Date();
  const todayKey = toLocalDateKey(now);

  const subjects: Subject[] = [
    {
      id: 'demo-subj-algorithms',
      name: 'Algorithms & Data Structures',
      description: 'Graph algorithms, dynamic programming, and complexity analysis',
      color: '#635BFF',
      createdAt: new Date(now.getTime() - 45 * 86400000).toISOString(),
    },
    {
      id: 'demo-subj-calculus',
      name: 'Linear Algebra & Calculus',
      description: 'Eigenvalues, multivariable integration, and proof sets',
      color: '#22C58B',
      createdAt: new Date(now.getTime() - 40 * 86400000).toISOString(),
    },
    {
      id: 'demo-subj-systems',
      name: 'Operating Systems',
      description: 'Concurrency, virtual memory, and kernel scheduling',
      color: '#F4B740',
      createdAt: new Date(now.getTime() - 35 * 86400000).toISOString(),
    },
    {
      id: 'demo-subj-biology',
      name: 'Molecular Biology',
      description: 'Gene expression, enzymatic pathways, and lab reading',
      color: '#EC4899',
      createdAt: new Date(now.getTime() - 28 * 86400000).toISOString(),
    },
  ];

  const sessions: StudySession[] = [];
  const pattern = [
    { offset: 0, entries: [{ s: 0, mins: 50, hour: 9 }, { s: 1, mins: 25, hour: 11 }, { s: 2, mins: 25, hour: 15 }] },
    { offset: -1, entries: [{ s: 0, mins: 50, hour: 10 }, { s: 2, mins: 50, hour: 14 }, { s: 3, mins: 25, hour: 19 }] },
    { offset: -2, entries: [{ s: 1, mins: 50, hour: 9 }, { s: 3, mins: 25, hour: 16 }] },
    { offset: -3, entries: [{ s: 0, mins: 25, hour: 11 }, { s: 1, mins: 50, hour: 14 }, { s: 2, mins: 25, hour: 18 }] },
    { offset: -4, entries: [{ s: 2, mins: 75, hour: 10 }, { s: 0, mins: 25, hour: 17 }] },
    { offset: -5, entries: [{ s: 3, mins: 50, hour: 13 }] },
    { offset: -7, entries: [{ s: 0, mins: 50, hour: 9 }, { s: 1, mins: 50, hour: 15 }] },
    { offset: -9, entries: [{ s: 2, mins: 50, hour: 10 }, { s: 3, mins: 50, hour: 16 }] },
    { offset: -11, entries: [{ s: 0, mins: 75, hour: 11 }, { s: 1, mins: 25, hour: 18 }] },
    { offset: -14, entries: [{ s: 1, mins: 50, hour: 9 }, { s: 2, mins: 50, hour: 14 }] },
    { offset: -17, entries: [{ s: 0, mins: 50, hour: 10 }, { s: 3, mins: 50, hour: 15 }] },
    { offset: -21, entries: [{ s: 2, mins: 50, hour: 11 }, { s: 0, mins: 50, hour: 16 }] },
    { offset: -25, entries: [{ s: 1, mins: 75, hour: 10 }, { s: 3, mins: 25, hour: 15 }] },
    { offset: -32, entries: [{ s: 0, mins: 50, hour: 9 }, { s: 2, mins: 50, hour: 14 }] },
    { offset: -40, entries: [{ s: 1, mins: 50, hour: 11 }, { s: 0, mins: 50, hour: 16 }] },
  ];

  pattern.forEach((day) => {
    const dateKey = addDaysToDateKey(todayKey, day.offset);
    const [y, m, d] = dateKey.split('-').map(Number);
    day.entries.forEach((entry, idx) => {
      const subj = subjects[entry.s];
      const start = new Date(y, m - 1, d, entry.hour, idx * 5, 0);
      const end = new Date(start.getTime() + entry.mins * 60 * 1000);
      sessions.push({
        id: `demo-sess-${dateKey}-${idx}`,
        subjectId: subj.id,
        subjectNameSnapshot: subj.name,
        subjectColorSnapshot: subj.color,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        durationSeconds: entry.mins * 60,
        date: dateKey,
        status: 'completed',
      });
    });
  });

  return {
    subjects,
    sessions,
    goals: { ...DEFAULT_GOALS },
  };
}
