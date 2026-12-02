import React, { useEffect, useRef, useState } from 'react';
import {
  Database,
  Download,
  FileSpreadsheet,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { DEFAULT_SETTINGS } from '../services/storage';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    theme,
    setTheme,
    exportJSON,
    exportCSV,
    importJSON,
    clearAllData,
    loadDemoData,
    sessions,
    subjects,
    addToast,
  } = useFocusFlow();

  const [focusMins, setFocusMins] = useState(String(settings.focusMinutes));
  const [shortBreakMins, setShortBreakMins] = useState(String(settings.shortBreakMinutes));
  const [longBreakMins, setLongBreakMins] = useState(String(settings.longBreakMinutes));
  const [longBreakInterval, setLongBreakInterval] = useState(String(settings.longBreakInterval));
  const [autoStartBreaks, setAutoStartBreaks] = useState(settings.autoStartBreaks);
  const [autoStartFocus, setAutoStartFocus] = useState(settings.autoStartFocus);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);

  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [demoDialogOpen, setDemoDialogOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFocusMins(String(settings.focusMinutes));
    setShortBreakMins(String(settings.shortBreakMinutes));
    setLongBreakMins(String(settings.longBreakMinutes));
    setLongBreakInterval(String(settings.longBreakInterval));
    setAutoStartBreaks(settings.autoStartBreaks);
    setAutoStartFocus(settings.autoStartFocus);
    setSoundEnabled(settings.soundEnabled);
  }, [settings]);

  const handleSaveTimerSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);

    const res = updateSettings({
      focusMinutes: Number(focusMins),
      shortBreakMinutes: Number(shortBreakMins),
      longBreakMinutes: Number(longBreakMins),
      longBreakInterval: Number(longBreakInterval),
      autoStartBreaks,
      autoStartFocus,
      soundEnabled,
    });

    if (!res.ok) {
      setSettingsError(res.error ?? 'Invalid timer settings.');
      return;
    }

    addToast({
      type: 'success',
      title: 'Timer preferences saved',
      description: 'Updated durations will apply to new sessions.',
    });
  };

  const handleResetDefaultTimer = () => {
    setSettingsError(null);
    updateSettings(DEFAULT_SETTINGS);
    addToast({
      type: 'info',
      title: 'Timer settings restored to defaults',
    });
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = importJSON(content);
      if (!result.ok) {
        setImportError(result.error ?? 'Failed to import file.');
        addToast({
          type: 'error',
          title: 'Import failed',
          description: result.error,
        });
      } else {
        addToast({
          type: 'success',
          title: 'Backup imported successfully',
          description: result.summary,
        });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setImportError('Unable to read the selected file.');
    };
    reader.readAsText(file);
  };

  const handleTriggerDemoLoad = () => {
    if (sessions.length > 0 || subjects.length > 0) {
      setDemoDialogOpen(true);
    } else {
      loadDemoData();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Timer Preferences */}
      <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
              Timer Preferences
            </h2>
            <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
              Customize Pomodoro intervals and automatic session transitions
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDefaultTimer}
            className="text-xs font-medium text-[#635BFF] hover:underline whitespace-nowrap"
          >
            Reset to Defaults
          </button>
        </div>

        <form onSubmit={handleSaveTimerSettings} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="focus-duration-input"
                className="block text-xs font-medium text-[#202438] dark:text-[#F1F3FA]"
              >
                Focus Duration (min)
              </label>
              <input
                id="focus-duration-input"
                type="number"
                min={1}
                max={180}
                value={focusMins}
                onChange={(e) => setFocusMins(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 font-mono-tabular text-sm text-[#202438] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
            </div>

            <div>
              <label
                htmlFor="short-break-input"
                className="block text-xs font-medium text-[#202438] dark:text-[#F1F3FA]"
              >
                Short Break (min)
              </label>
              <input
                id="short-break-input"
                type="number"
                min={1}
                max={60}
                value={shortBreakMins}
                onChange={(e) => setShortBreakMins(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 font-mono-tabular text-sm text-[#202438] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
            </div>

            <div>
              <label
                htmlFor="long-break-input"
                className="block text-xs font-medium text-[#202438] dark:text-[#F1F3FA]"
              >
                Long Break (min)
              </label>
              <input
                id="long-break-input"
                type="number"
                min={1}
                max={90}
                value={longBreakMins}
                onChange={(e) => setLongBreakMins(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 font-mono-tabular text-sm text-[#202438] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
            </div>

            <div>
              <label
                htmlFor="long-break-interval-input"
                className="block text-xs font-medium text-[#202438] dark:text-[#F1F3FA]"
              >
                Long Break Interval
              </label>
              <input
                id="long-break-interval-input"
                type="number"
                min={1}
                max={12}
                value={longBreakInterval}
                onChange={(e) => setLongBreakInterval(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 font-mono-tabular text-sm text-[#202438] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
            </div>
          </div>

          <div className="divide-y divide-[#E9EAF1] border-t border-[#E9EAF1] pt-2 dark:divide-[#26293B] dark:border-[#26293B]">
            <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
              <div>
                <span className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]">
                  Auto-start breaks
                </span>
                <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Automatically begin short or long breaks when a focus session finishes
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoStartBreaks}
                onChange={(e) => setAutoStartBreaks(e.target.checked)}
                className="h-5 w-5 accent-[#635BFF] rounded"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
              <div>
                <span className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]">
                  Auto-start focus sessions
                </span>
                <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Automatically begin the next focus session after a break ends
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoStartFocus}
                onChange={(e) => setAutoStartFocus(e.target.checked)}
                className="h-5 w-5 accent-[#635BFF] rounded"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
              <div>
                <span className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]">
                  Timer sound notification
                </span>
                <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Play a gentle chime when a focus or break session completes
                </span>
              </div>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="h-5 w-5 accent-[#635BFF] rounded"
              />
            </label>
          </div>

          {settingsError && (
            <p className="rounded-xl bg-[#F06565]/10 px-3.5 py-2.5 text-xs font-medium text-[#F06565]">
              {settingsError}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#635BFF] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#5249F5] whitespace-nowrap shrink-0"
            >
              Save Timer Preferences
            </button>
          </div>
        </form>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
        <h2 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
          Appearance
        </h2>
        <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
          Choose a calm light or dark workspace theme
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex min-h-[56px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
              theme === 'light'
                ? 'border-[#635BFF] bg-[#635BFF]/8 text-[#202438]'
                : 'border-[#E9EAF1] text-[#85899B] hover:border-[#635BFF]/40 dark:border-[#26293B] dark:text-[#9CA1B8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sun className="h-5 w-5 text-[#F4B740]" />
              <div>
                <span className="block text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                  Light Mode
                </span>
                <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Crisp neutral canvas for daytime study
                </span>
              </div>
            </div>
            {theme === 'light' && (
              <span className="text-xs font-semibold text-[#635BFF]">Active</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex min-h-[56px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
              theme === 'dark'
                ? 'border-[#635BFF] bg-[#635BFF]/15 text-[#F1F3FA]'
                : 'border-[#E9EAF1] text-[#85899B] hover:border-[#635BFF]/40 dark:border-[#26293B] dark:text-[#9CA1B8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Moon className="h-5 w-5 text-[#8B80F9]" />
              <div>
                <span className="block text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                  Dark Mode
                </span>
                <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  Low-glare palette for evening sessions
                </span>
              </div>
            </div>
            {theme === 'dark' && (
              <span className="text-xs font-semibold text-[#635BFF]">Active</span>
            )}
          </button>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
        <h2 className="font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
          Data Management
        </h2>
        <p className="mt-0.5 text-xs text-[#85899B] dark:text-[#9CA1B8]">
          All data is stored locally in your browser. Export backups anytime or import a previous
          JSON file.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={exportJSON}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E9EAF1] px-4 py-2.5 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
          >
            <Download className="h-4 w-4 text-[#635BFF]" />
            <span>Export Backup (JSON)</span>
          </button>

          <button
            type="button"
            onClick={exportCSV}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E9EAF1] px-4 py-2.5 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#22C58B]" />
            <span>Download Study History (CSV)</span>
          </button>

          <label className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E9EAF1] px-4 py-2.5 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]">
            <Upload className="h-4 w-4 text-[#8B80F9]" />
            <span>Import Backup (JSON)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFileChange}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={handleTriggerDemoLoad}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E9EAF1] px-4 py-2.5 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
          >
            <Database className="h-4 w-4 text-[#F4B740]" />
            <span>Load Sample Study Data (Demo)</span>
          </button>
        </div>

        {importError && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-[#F06565]/10 px-3.5 py-2.5 text-xs font-medium text-[#F06565]"
          >
            {importError}
          </p>
        )}

        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#E9EAF1] pt-5 sm:flex-row sm:items-center dark:border-[#26293B]">
          <div>
            <h3 className="text-sm font-semibold text-[#F06565]">Clear All Application Data</h3>
            <p className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
              Permanently remove all subjects, study history, and reset goals and preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setClearDialogOpen(true)}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#F06565]/40 bg-[#F06565]/10 px-4 py-2 text-sm font-medium text-[#F06565] transition-colors hover:bg-[#F06565] hover:text-white whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All Data</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={clearDialogOpen}
        title="Clear All Application Data?"
        description="This will permanently erase all your subjects, completed study sessions, and custom settings from browser LocalStorage. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Clear Everything"
        variant="danger"
        onConfirm={() => {
          clearAllData();
          setClearDialogOpen(false);
        }}
        onCancel={() => setClearDialogOpen(false)}
      />

      <ConfirmDialog
        isOpen={demoDialogOpen}
        title="Replace Existing Data with Demo Mode?"
        description="Loading the sample study dataset will replace your current subjects and study sessions with sample data for exploration. Export a backup first if you wish to keep your records."
        confirmLabel="Load Demo Dataset"
        variant="primary"
        onConfirm={() => {
          loadDemoData();
          setDemoDialogOpen(false);
        }}
        onCancel={() => setDemoDialogOpen(false)}
      />
    </div>
  );
};
