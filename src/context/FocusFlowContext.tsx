import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  FocusFlowExportData,
  NavPage,
  PersistedTimerState,
  StudyGoals,
  StudySession,
  Subject,
  ThemeMode,
  TimerMode,
  TimerSettings,
  ToastMessage,
} from '../types';
import {
  buildDemoDataset,
  createDefaultTimerState,
  DEFAULT_GOALS,
  DEFAULT_SETTINGS,
  DEFAULT_THEME,
  exportSessionsToCSV,
  isLocalStorageAvailable,
  isValidGoals,
  isValidSessionArray,
  isValidSettings,
  isValidSubjectArray,
  isValidTheme,
  isValidTimerState,
  readStorage,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  validateImportedPayload,
  writeStorage,
} from '../services/storage';
import { generateId, toLocalDateKey } from '../utils/formatters';
import { playTimerCompletionChime } from '../utils/sound';

interface FocusFlowContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  settings: TimerSettings;
  updateSettings: (next: TimerSettings) => { ok: boolean; error?: string };
  goals: StudyGoals;
  updateGoals: (next: StudyGoals) => { ok: boolean; error?: string };
  subjects: Subject[];
  addSubject: (input: { name: string; description?: string; color: string }) => {
    ok: boolean;
    subject?: Subject;
    error?: string;
  };
  updateSubject: (
    id: string,
    input: { name: string; description?: string; color: string }
  ) => { ok: boolean; error?: string };
  deleteSubject: (id: string) => void;
  sessions: StudySession[];
  deleteSession: (id: string) => void;
  timerState: PersistedTimerState;
  displaySeconds: number;
  startTimer: () => { ok: boolean; error?: string };
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  skipSession: () => void;
  switchTimerMode: (mode: TimerMode) => void;
  selectSubjectForTimer: (subjectId: string | null) => void;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  storageError: string | null;
  dismissStorageError: () => void;
  exportJSON: () => void;
  exportCSV: () => void;
  importJSON: (rawText: string) => { ok: boolean; error?: string; summary?: string };
  clearAllData: () => void;
  loadDemoData: () => void;
  isDemoMode: boolean;
  exitDemoMode: () => void;
}

const FocusFlowContext = createContext<FocusFlowContextValue | null>(null);

function getModeDurationSeconds(mode: TimerMode, settings: TimerSettings): number {
  if (mode === 'focus') return settings.focusMinutes * 60;
  if (mode === 'short_break') return settings.shortBreakMinutes * 60;
  return settings.longBreakMinutes * 60;
}

export const FocusFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [storageError, setStorageError] = useState<string | null>(() =>
    isLocalStorageAvailable()
      ? null
      : 'Browser LocalStorage is unavailable. Changes may not persist after closing this tab.'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [theme, setThemeState] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(STORAGE_KEYS.THEME, DEFAULT_THEME, isValidTheme)
  );
  const [settings, setSettingsState] = useState<TimerSettings>(() =>
    readStorage<TimerSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS, isValidSettings)
  );
  const [goals, setGoalsState] = useState<StudyGoals>(() =>
    readStorage<StudyGoals>(STORAGE_KEYS.GOALS, DEFAULT_GOALS, isValidGoals)
  );
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.DEMO_MODE) === 'true';
    } catch {
      return false;
    }
  });

  const [subjects, setSubjectsState] = useState<Subject[]>(() => {
    const loaded = readStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, [], isValidSubjectArray);
    const demoFlag = (() => {
      try {
        return window.localStorage.getItem(STORAGE_KEYS.DEMO_MODE) === 'true';
      } catch {
        return false;
      }
    })();
    // Ensure unflagged leftover demo data never presents a used UI to new visitors
    if (!demoFlag) {
      const cleaned = loaded.filter((s) => !s.id.startsWith('demo-subj-'));
      if (cleaned.length !== loaded.length) {
        writeStorage(STORAGE_KEYS.SUBJECTS, cleaned);
      }
      return cleaned;
    }
    return loaded;
  });

  const [sessions, setSessionsState] = useState<StudySession[]>(() => {
    const loaded = readStorage<StudySession[]>(STORAGE_KEYS.SESSIONS, [], isValidSessionArray);
    const demoFlag = (() => {
      try {
        return window.localStorage.getItem(STORAGE_KEYS.DEMO_MODE) === 'true';
      } catch {
        return false;
      }
    })();
    if (!demoFlag) {
      const cleaned = loaded.filter((s) => !s.id.startsWith('demo-sess-'));
      if (cleaned.length !== loaded.length) {
        writeStorage(STORAGE_KEYS.SESSIONS, cleaned);
      }
      return cleaned;
    }
    return loaded;
  });

  const [timerState, setTimerState] = useState<PersistedTimerState>(() => {
    const initialSettings = readStorage<TimerSettings>(
      STORAGE_KEYS.SETTINGS,
      DEFAULT_SETTINGS,
      isValidSettings
    );
    const defaultTimer = createDefaultTimerState(initialSettings);
    const saved = readStorage<PersistedTimerState>(
      STORAGE_KEYS.TIMER_STATE,
      defaultTimer,
      isValidTimerState
    );
    const demoFlag = (() => {
      try {
        return window.localStorage.getItem(STORAGE_KEYS.DEMO_MODE) === 'true';
      } catch {
        return false;
      }
    })();
    if (!demoFlag && saved.selectedSubjectId?.startsWith('demo-subj-')) {
      return defaultTimer;
    }
    return saved;
  });

  const [displaySeconds, setDisplaySeconds] = useState<number>(() => {
    if (timerState.status === 'running' && timerState.targetEndTime !== null) {
      return Math.max(0, Math.ceil((timerState.targetEndTime - Date.now()) / 1000));
    }
    return timerState.remainingSeconds;
  });

  // Refs for atomic access inside intervals & visibility listeners
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const subjectsRef = useRef(subjects);
  subjectsRef.current = subjects;

  const sessionsRef = useRef(sessions);
  sessionsRef.current = sessions;

  const timerStateRef = useRef(timerState);
  timerStateRef.current = timerState;

  const completedGuardRef = useRef<Set<string>>(new Set());

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId();
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const persist = useCallback(<T,>(key: string, value: T): boolean => {
    const res = writeStorage(key, value);
    if (!res.ok && res.error) {
      setStorageError(res.error);
      return false;
    }
    return true;
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    persist(STORAGE_KEYS.THEME, theme);
  }, [theme, persist]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Persist timerState changes
  useEffect(() => {
    persist(STORAGE_KEYS.TIMER_STATE, timerState);
  }, [timerState, persist]);

  // Complete a finished timer cycle cleanly & idempotently
  const handleTimerCompletion = useCallback(
    (state: PersistedTimerState) => {
      if (state.status !== 'running' || state.targetEndTime === null) return;
      if (completedGuardRef.current.has(state.activeSessionId)) return;
      if (state.lastCompletedSessionId === state.activeSessionId) return;

      completedGuardRef.current.add(state.activeSessionId);

      const currentSettings = settingsRef.current;
      const currentSubjects = subjectsRef.current;
      const completedAtMs = state.targetEndTime;

      if (state.mode === 'focus') {
        const matchedSubject = currentSubjects.find((s) => s.id === state.selectedSubjectId);
        const startIso =
          state.sessionStartedAt ??
          new Date(completedAtMs - state.plannedDurationSeconds * 1000).toISOString();
        const endIso = new Date(completedAtMs).toISOString();
        const sessionDateKey = toLocalDateKey(new Date(startIso));

        const newSession: StudySession = {
          id: state.activeSessionId,
          subjectId: state.selectedSubjectId ?? 'unassigned',
          subjectNameSnapshot: matchedSubject
            ? matchedSubject.name
            : state.selectedSubjectNameSnapshot || 'Archived Subject',
          subjectColorSnapshot: matchedSubject
            ? matchedSubject.color
            : state.selectedSubjectColorSnapshot || '#635BFF',
          startTime: startIso,
          endTime: endIso,
          durationSeconds: state.plannedDurationSeconds,
          date: sessionDateKey,
          status: 'completed',
        };

        if (!sessionsRef.current.some((s) => s.id === newSession.id)) {
          const nextSessions = [newSession, ...sessionsRef.current];
          sessionsRef.current = nextSessions;
          setSessionsState(nextSessions);
          persist(STORAGE_KEYS.SESSIONS, nextSessions);
        }

        if (currentSettings.soundEnabled) {
          playTimerCompletionChime('focus');
        }

        const nextCycleCount = state.completedFocusInCycle + 1;
        const shouldLongBreak = nextCycleCount >= currentSettings.longBreakInterval;
        const nextMode: TimerMode = shouldLongBreak ? 'long_break' : 'short_break';
        const nextDurationSecs = getModeDurationSeconds(nextMode, currentSettings);
        const autoStart = currentSettings.autoStartBreaks;
        const nowMs = Date.now();

        addToast({
          type: 'success',
          title: 'Focus session completed',
          description: `${newSession.subjectNameSnapshot} logged (${Math.round(
            state.plannedDurationSeconds / 60
          )} min). Next: ${shouldLongBreak ? 'Long Break' : 'Short Break'}.`,
        });

        setTimerState({
          activeSessionId: generateId(),
          mode: nextMode,
          status: autoStart ? 'running' : 'idle',
          targetEndTime: autoStart ? nowMs + nextDurationSecs * 1000 : null,
          remainingSeconds: nextDurationSecs,
          plannedDurationSeconds: nextDurationSecs,
          sessionStartedAt: autoStart ? new Date(nowMs).toISOString() : null,
          selectedSubjectId: state.selectedSubjectId,
          completedFocusInCycle: nextCycleCount,
          lastCompletedSessionId: state.activeSessionId,
        });
        setDisplaySeconds(nextDurationSecs);
      } else {
        // Break completed -> return to focus
        if (currentSettings.soundEnabled) {
          playTimerCompletionChime('break');
        }

        const nextFocusSecs = getModeDurationSeconds('focus', currentSettings);
        const resetCycle = state.mode === 'long_break' ? 0 : state.completedFocusInCycle;
        const hasValidSubject =
          state.selectedSubjectId !== null &&
          currentSubjects.some((s) => s.id === state.selectedSubjectId);
        const autoStart = currentSettings.autoStartFocus && hasValidSubject;
        const nowMs = Date.now();

        addToast({
          type: 'info',
          title: state.mode === 'long_break' ? 'Long break finished' : 'Short break finished',
          description: autoStart
            ? 'Next focus session started automatically.'
            : 'Ready to begin your next focus session.',
        });

        setTimerState({
          activeSessionId: generateId(),
          mode: 'focus',
          status: autoStart ? 'running' : 'idle',
          targetEndTime: autoStart ? nowMs + nextFocusSecs * 1000 : null,
          remainingSeconds: nextFocusSecs,
          plannedDurationSeconds: nextFocusSecs,
          sessionStartedAt: autoStart ? new Date(nowMs).toISOString() : null,
          selectedSubjectId: state.selectedSubjectId,
          completedFocusInCycle: resetCycle,
          lastCompletedSessionId: state.activeSessionId,
        });
        setDisplaySeconds(nextFocusSecs);
      }
    },
    [addToast, persist]
  );

  // Tick & visibility synchronization
  const syncTimerTick = useCallback(() => {
    const state = timerStateRef.current;
    if (state.status !== 'running' || state.targetEndTime === null) {
      setDisplaySeconds(state.remainingSeconds);
      return;
    }
    const diffMs = state.targetEndTime - Date.now();
    if (diffMs <= 0) {
      setDisplaySeconds(0);
      handleTimerCompletion(state);
    } else {
      setDisplaySeconds(Math.ceil(diffMs / 1000));
    }
  }, [handleTimerCompletion]);

  useEffect(() => {
    syncTimerTick();
    if (timerState.status !== 'running') return;

    const intervalId = window.setInterval(syncTimerTick, 250);
    const handleVisibilityOrFocus = () => {
      syncTimerTick();
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [timerState.status, timerState.targetEndTime, syncTimerTick]);

  // Keep browser document title informative when timer is running
  useEffect(() => {
    if (timerState.status === 'running') {
      const mins = String(Math.floor(displaySeconds / 60)).padStart(2, '0');
      const secs = String(displaySeconds % 60).padStart(2, '0');
      const modeLabel =
        timerState.mode === 'focus'
          ? 'Focus'
          : timerState.mode === 'short_break'
          ? 'Short Break'
          : 'Long Break';
      document.title = `${mins}:${secs} · ${modeLabel} — FOCUSFLOW`;
    } else {
      document.title = 'FOCUSFLOW — Focus & Study Session Manager';
    }
  }, [timerState.status, timerState.mode, displaySeconds]);

  // Timer actions
  const selectSubjectForTimer = useCallback((subjectId: string | null) => {
    const subj = subjectId ? subjectsRef.current.find((s) => s.id === subjectId) : undefined;
    setTimerState((prev) => ({
      ...prev,
      selectedSubjectId: subjectId,
      selectedSubjectNameSnapshot: subj ? subj.name : null,
      selectedSubjectColorSnapshot: subj ? subj.color : null,
    }));
  }, []);

  const startTimer = useCallback((): { ok: boolean; error?: string } => {
    const state = timerStateRef.current;
    if (state.status === 'running') {
      return { ok: true };
    }
    let matchedSubject: Subject | undefined;
    if (state.mode === 'focus') {
      if (!state.selectedSubjectId) {
        return { ok: false, error: 'Please select or create a study subject before starting.' };
      }
      matchedSubject = subjectsRef.current.find((s) => s.id === state.selectedSubjectId);
      if (!matchedSubject) {
        return { ok: false, error: 'Selected subject no longer exists. Please choose another subject.' };
      }
    }

    const durationSecs =
      state.status === 'paused'
        ? state.remainingSeconds
        : getModeDurationSeconds(state.mode, settingsRef.current);
    const nowMs = Date.now();

    setTimerState((prev) => ({
      ...prev,
      activeSessionId: prev.status === 'paused' ? prev.activeSessionId : generateId(),
      status: 'running',
      targetEndTime: nowMs + durationSecs * 1000,
      remainingSeconds: durationSecs,
      plannedDurationSeconds:
        prev.status === 'paused' ? prev.plannedDurationSeconds : durationSecs,
      sessionStartedAt:
        prev.status === 'paused' && prev.sessionStartedAt
          ? prev.sessionStartedAt
          : new Date(nowMs).toISOString(),
      selectedSubjectNameSnapshot: matchedSubject
        ? matchedSubject.name
        : prev.selectedSubjectNameSnapshot ?? null,
      selectedSubjectColorSnapshot: matchedSubject
        ? matchedSubject.color
        : prev.selectedSubjectColorSnapshot ?? null,
    }));
    setDisplaySeconds(durationSecs);
    return { ok: true };
  }, []);

  const pauseTimer = useCallback(() => {
    const state = timerStateRef.current;
    if (state.status !== 'running' || state.targetEndTime === null) return;
    const remaining = Math.max(1, Math.ceil((state.targetEndTime - Date.now()) / 1000));
    setTimerState((prev) => ({
      ...prev,
      status: 'paused',
      targetEndTime: null,
      remainingSeconds: remaining,
    }));
    setDisplaySeconds(remaining);
  }, []);

  const resumeTimer = useCallback(() => {
    const state = timerStateRef.current;
    if (state.status !== 'paused') return;
    const nowMs = Date.now();
    const remaining = Math.max(1, state.remainingSeconds);
    setTimerState((prev) => ({
      ...prev,
      status: 'running',
      targetEndTime: nowMs + remaining * 1000,
    }));
  }, []);

  const resetTimer = useCallback(() => {
    const state = timerStateRef.current;
    const durationSecs = getModeDurationSeconds(state.mode, settingsRef.current);
    setTimerState((prev) => ({
      ...prev,
      activeSessionId: generateId(),
      status: 'idle',
      targetEndTime: null,
      remainingSeconds: durationSecs,
      plannedDurationSeconds: durationSecs,
      sessionStartedAt: null,
    }));
    setDisplaySeconds(durationSecs);
  }, []);

  const switchTimerMode = useCallback((mode: TimerMode) => {
    const durationSecs = getModeDurationSeconds(mode, settingsRef.current);
    setTimerState((prev) => ({
      ...prev,
      activeSessionId: generateId(),
      mode,
      status: 'idle',
      targetEndTime: null,
      remainingSeconds: durationSecs,
      plannedDurationSeconds: durationSecs,
      sessionStartedAt: null,
    }));
    setDisplaySeconds(durationSecs);
  }, []);

  const skipSession = useCallback(() => {
    const state = timerStateRef.current;
    const currentSettings = settingsRef.current;
    let nextMode: TimerMode = 'focus';
    let nextCycle = state.completedFocusInCycle;

    if (state.mode === 'focus') {
      const shouldLong = state.completedFocusInCycle + 1 >= currentSettings.longBreakInterval;
      nextMode = shouldLong ? 'long_break' : 'short_break';
    } else {
      nextMode = 'focus';
      if (state.mode === 'long_break') {
        nextCycle = 0;
      }
    }

    const durationSecs = getModeDurationSeconds(nextMode, currentSettings);
    setTimerState((prev) => ({
      ...prev,
      activeSessionId: generateId(),
      mode: nextMode,
      status: 'idle',
      targetEndTime: null,
      remainingSeconds: durationSecs,
      plannedDurationSeconds: durationSecs,
      sessionStartedAt: null,
      completedFocusInCycle: nextCycle,
    }));
    setDisplaySeconds(durationSecs);
  }, []);

  // Subject CRUD
  const addSubject = useCallback(
    (input: { name: string; description?: string; color: string }) => {
      const trimmed = input.name.trim();
      if (!trimmed) {
        return { ok: false, error: 'Subject name cannot be empty.' };
      }
      const duplicate = subjectsRef.current.some(
        (s) => s.name.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: `A subject named "${trimmed}" already exists.` };
      }

      const newSubject: Subject = {
        id: generateId(),
        name: trimmed,
        description: input.description?.trim() || undefined,
        color: input.color,
        createdAt: new Date().toISOString(),
      };

      const next = [...subjectsRef.current, newSubject];
      setSubjectsState(next);
      persist(STORAGE_KEYS.SUBJECTS, next);

      // Auto-select if timer has no subject chosen yet
      if (!timerStateRef.current.selectedSubjectId) {
        setTimerState((prev) => ({
          ...prev,
          selectedSubjectId: newSubject.id,
          selectedSubjectNameSnapshot: newSubject.name,
          selectedSubjectColorSnapshot: newSubject.color,
        }));
      }

      return { ok: true, subject: newSubject };
    },
    [persist]
  );

  const updateSubject = useCallback(
    (id: string, input: { name: string; description?: string; color: string }) => {
      const trimmed = input.name.trim();
      if (!trimmed) {
        return { ok: false, error: 'Subject name cannot be empty.' };
      }
      const duplicate = subjectsRef.current.some(
        (s) => s.id !== id && s.name.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: `Another subject named "${trimmed}" already exists.` };
      }

      const next = subjectsRef.current.map((s) =>
        s.id === id
          ? {
              ...s,
              name: trimmed,
              description: input.description?.trim() || undefined,
              color: input.color,
            }
          : s
      );
      setSubjectsState(next);
      persist(STORAGE_KEYS.SUBJECTS, next);
      return { ok: true };
    },
    [persist]
  );

  const deleteSubject = useCallback(
    (id: string) => {
      const next = subjectsRef.current.filter((s) => s.id !== id);
      setSubjectsState(next);
      persist(STORAGE_KEYS.SUBJECTS, next);

      // Historical sessions keep subjectNameSnapshot and subjectColorSnapshot untouched.
      if (timerStateRef.current.selectedSubjectId === id && timerStateRef.current.status === 'idle') {
        setTimerState((prev) => ({
          ...prev,
          selectedSubjectId: next.length > 0 ? next[0].id : null,
        }));
      }
    },
    [persist]
  );

  // Session deletion
  const deleteSession = useCallback(
    (id: string) => {
      const next = sessionsRef.current.filter((s) => s.id !== id);
      setSessionsState(next);
      persist(STORAGE_KEYS.SESSIONS, next);
    },
    [persist]
  );

  // Goals update
  const updateGoals = useCallback(
    (next: StudyGoals): { ok: boolean; error?: string } => {
      if (
        !Number.isFinite(next.dailyTargetMinutes) ||
        next.dailyTargetMinutes < 5 ||
        next.dailyTargetMinutes > 1440
      ) {
        return { ok: false, error: 'Daily goal must be between 5 and 1,440 minutes.' };
      }
      if (
        !Number.isFinite(next.weeklyTargetMinutes) ||
        next.weeklyTargetMinutes < 15 ||
        next.weeklyTargetMinutes > 10080
      ) {
        return { ok: false, error: 'Weekly goal must be between 15 and 10,080 minutes.' };
      }
      const clean: StudyGoals = {
        dailyTargetMinutes: Math.round(next.dailyTargetMinutes),
        weeklyTargetMinutes: Math.round(next.weeklyTargetMinutes),
      };
      setGoalsState(clean);
      persist(STORAGE_KEYS.GOALS, clean);
      return { ok: true };
    },
    [persist]
  );

  // Settings update
  const updateSettings = useCallback(
    (next: TimerSettings): { ok: boolean; error?: string } => {
      if (!isValidSettings(next)) {
        return {
          ok: false,
          error:
            'Please enter valid durations (Focus: 1–180m, Short Break: 1–60m, Long Break: 1–90m, Interval: 1–12 sessions).',
        };
      }
      const clean: TimerSettings = {
        focusMinutes: Math.round(next.focusMinutes),
        shortBreakMinutes: Math.round(next.shortBreakMinutes),
        longBreakMinutes: Math.round(next.longBreakMinutes),
        longBreakInterval: Math.round(next.longBreakInterval),
        autoStartBreaks: Boolean(next.autoStartBreaks),
        autoStartFocus: Boolean(next.autoStartFocus),
        soundEnabled: Boolean(next.soundEnabled),
      };
      setSettingsState(clean);
      persist(STORAGE_KEYS.SETTINGS, clean);

      // Update idle timer remaining time immediately to reflect new settings
      if (timerStateRef.current.status === 'idle') {
        const newSecs = getModeDurationSeconds(timerStateRef.current.mode, clean);
        setTimerState((prev) => ({
          ...prev,
          remainingSeconds: newSecs,
          plannedDurationSeconds: newSecs,
        }));
        setDisplaySeconds(newSecs);
      }

      return { ok: true };
    },
    [persist]
  );

  // Export & Import
  const exportJSON = useCallback(() => {
    const payload: FocusFlowExportData = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      settings,
      goals,
      subjects,
      sessions,
      theme,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusflow-backup-${toLocalDateKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'JSON backup exported' });
  }, [settings, goals, subjects, sessions, theme, addToast]);

  const exportCSV = useCallback(() => {
    const csv = exportSessionsToCSV(sessions, subjects);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusflow-study-history-${toLocalDateKey()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'CSV study history downloaded' });
  }, [sessions, subjects, addToast]);

  const importJSON = useCallback(
    (rawText: string): { ok: boolean; error?: string; summary?: string } => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return { ok: false, error: 'The selected file is not valid JSON.' };
      }

      const result = validateImportedPayload(parsed);
      if (!result.valid) {
        return { ok: false, error: result.error };
      }

      const data = result.data;
      setSettingsState(data.settings);
      setGoalsState(data.goals);
      setSubjectsState(data.subjects);
      setSessionsState(data.sessions);

      persist(STORAGE_KEYS.SETTINGS, data.settings);
      persist(STORAGE_KEYS.GOALS, data.goals);
      persist(STORAGE_KEYS.SUBJECTS, data.subjects);
      persist(STORAGE_KEYS.SESSIONS, data.sessions);

      if (data.theme) {
        setThemeState(data.theme);
      }

      const freshTimer = createDefaultTimerState(data.settings);
      freshTimer.selectedSubjectId = data.subjects.length > 0 ? data.subjects[0].id : null;
      setTimerState(freshTimer);
      setDisplaySeconds(freshTimer.remainingSeconds);

      try {
        window.localStorage.removeItem(STORAGE_KEYS.DEMO_MODE);
      } catch {
        // ignore
      }
      setIsDemoMode(false);

      return {
        ok: true,
        summary: `Imported ${data.subjects.length} subjects and ${data.sessions.length} study sessions.`,
      };
    },
    [persist]
  );

  const clearAllData = useCallback(() => {
    setSettingsState(DEFAULT_SETTINGS);
    setGoalsState(DEFAULT_GOALS);
    setSubjectsState([]);
    setSessionsState([]);
    const freshTimer = createDefaultTimerState(DEFAULT_SETTINGS);
    setTimerState(freshTimer);
    setDisplaySeconds(freshTimer.remainingSeconds);

    persist(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    persist(STORAGE_KEYS.GOALS, DEFAULT_GOALS);
    persist(STORAGE_KEYS.SUBJECTS, []);
    persist(STORAGE_KEYS.SESSIONS, []);
    persist(STORAGE_KEYS.TIMER_STATE, freshTimer);

    try {
      window.localStorage.removeItem(STORAGE_KEYS.DEMO_MODE);
    } catch {
      // ignore
    }
    setIsDemoMode(false);

    addToast({
      type: 'info',
      title: 'All application data cleared',
      description: 'Settings and goals were reset to defaults.',
    });
  }, [persist, addToast]);

  const loadDemoData = useCallback(() => {
    const demo = buildDemoDataset();
    setSubjectsState(demo.subjects);
    setSessionsState(demo.sessions);
    setGoalsState(demo.goals);

    persist(STORAGE_KEYS.SUBJECTS, demo.subjects);
    persist(STORAGE_KEYS.SESSIONS, demo.sessions);
    persist(STORAGE_KEYS.GOALS, demo.goals);
    try {
      window.localStorage.setItem(STORAGE_KEYS.DEMO_MODE, 'true');
    } catch {
      // ignore
    }
    setIsDemoMode(true);

    const freshTimer = createDefaultTimerState(settingsRef.current);
    freshTimer.selectedSubjectId = demo.subjects[0].id;
    freshTimer.selectedSubjectNameSnapshot = demo.subjects[0].name;
    freshTimer.selectedSubjectColorSnapshot = demo.subjects[0].color;
    setTimerState(freshTimer);
    setDisplaySeconds(freshTimer.remainingSeconds);

    addToast({
      type: 'success',
      title: 'Demo dataset loaded',
      description: `Added ${demo.subjects.length} subjects and ${demo.sessions.length} sample study sessions.`,
    });
  }, [persist, addToast]);

  const exitDemoMode = useCallback(() => {
    clearAllData();
  }, [clearAllData]);

  return (
    <FocusFlowContext.Provider
      value={{
        activePage,
        setActivePage,
        theme,
        setTheme,
        toggleTheme,
        settings,
        updateSettings,
        goals,
        updateGoals,
        subjects,
        addSubject,
        updateSubject,
        deleteSubject,
        sessions,
        deleteSession,
        timerState,
        displaySeconds,
        startTimer,
        pauseTimer,
        resumeTimer,
        resetTimer,
        skipSession,
        switchTimerMode,
        selectSubjectForTimer,
        toasts,
        addToast,
        dismissToast,
        storageError,
        dismissStorageError,
        exportJSON,
        exportCSV,
        importJSON,
        clearAllData,
        loadDemoData,
        isDemoMode,
        exitDemoMode,
      }}
    >
      {children}
    </FocusFlowContext.Provider>
  );
};

export function useFocusFlow(): FocusFlowContextValue {
  const ctx = useContext(FocusFlowContext);
  if (!ctx) {
    throw new Error('useFocusFlow must be used within FocusFlowProvider');
  }
  return ctx;
}
