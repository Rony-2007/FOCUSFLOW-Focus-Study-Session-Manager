# FOCUSFLOW — Focus & Study Session Manager

A calm, distraction-free personal study productivity web application built with React, TypeScript, Tailwind CSS, and Recharts. FOCUSFLOW helps students organize their study subjects, run timestamp-accurate Pomodoro focus sessions, track daily and weekly goals, and analyze long-term study habits—operating 100% client-side with browser LocalStorage.

**Live Application:** [https://focusflow-focus-study-session-manag.vercel.app/](https://focusflow-focus-study-session-manag.vercel.app/)

---

## Key Features

### 1. Overview Dashboard
- **Fresh-Start Onboarding**: New users start with a clean, unpopulated workspace (`"Welcome to FOCUSFLOW!"`) and a 3-step getting-started guide (`Add a Subject`, `Set Study Goals`, `Start Focusing`), automatically transitioning to `"Welcome back!"` once study activity begins.
- Four live KPI cards: **Total Study Time Today**, **Completed Focus Sessions**, **Daily Goal Progress**, and **Current Study Streak**.
- **Today's Focus** subject-by-subject breakdown and remaining target time.
- **Recent Activity** table displaying the latest completed study sessions with quick navigation to full history.

### 2. Timestamp-Accurate Pomodoro Timer
- Three configurable modes: **Focus**, **Short Break**, and **Long Break** (automatically cycling after a configurable interval).
- **Zero-drift timing**: Calculates remaining time from a persisted `targetEndTime` timestamp rather than decrementing counters, ensuring accuracy across browser tab switches, inactivity, midnight boundaries, and page refreshes.
- Full controls: **Start**, **Pause**, **Resume**, **Reset**, and **Skip Session**.
- Subject binding required before starting focus sessions, with inline subject creation directly from the timer view.
- Offline Web Audio API completion chimes and automatic mode transitions.

### 3. Subject Management
- Create, edit, and delete study subjects with custom color swatches and optional descriptions.
- Case-insensitive duplicate name prevention.
- Displays accumulated study time, session count, and percentage share per subject.
- Preserves historical study records and snapshots if a subject is deleted.

### 4. Study Session History
- Complete log of completed focus sessions with subject color, date, start time, duration, and completion status.
- Multi-criteria filtering by **Date Scope** (All Time, Current Week, Current Month, Specific Date), **Subject**, and **Search Query**.
- Sorting by most recent, oldest, longest duration, or shortest duration.
- Individual record deletion with confirmation and instant recalculation of all charts and statistics.

### 5. Goals Management
- Configurable **Daily** (default: 120 minutes) and **Weekly** (default: 840 minutes) study targets.
- Real-time progress bars, remaining duration, and Monday–Sunday daily goal breakdown cards.
- Calculated strictly from completed focus sessions using local calendar boundaries.

### 6. Analytics & Focus History Dashboard
- **Daily & Weekly Statistics**: Focus time, session counts, average and longest session durations, most productive day, and top subject.
- **Weekly Productivity Chart**: Interactive Monday–Sunday bar chart highlighting the current day.
- **Subject-Wise Distribution**: Donut chart synchronized with consistent subject colors.
- **Study Activity Heatmap**: 16-week calendar heatmap with 4 intensity levels and interactive day inspection.
- **Focus History Dashboard**: Dedicated multi-timeframe explorer (**Last 7 days**, **Last 30 days**, **Last 90 days**, **All time**) featuring:
  - Daily subject-wise stacked bar chart
  - Weekly subject-wise comparison chart
  - Historical study trend area chart
  - Most studied and least studied subject summaries

### 7. Settings & Local Data Portability
- Customize Pomodoro durations, long break intervals, auto-start behaviors, and sound notifications.
- **Light Mode & Dark Mode** persisted locally.
- **Export Backup (JSON)** and **Download Study History (CSV)** (sorted chronologically with UTF-8 BOM and RFC-4180 field escaping).
- **Import Backup (JSON)** with strict schema and finite-number type validation before overwriting data.
- **Clear All Data** with confirmation and an optional, explicitly isolated **Load Sample Study Data (Demo)** mode with a one-click **Exit Demo & Start Fresh** banner.

---

## Tech Stack

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Persistence**: Browser `localStorage` (versioned schema, zero backend or external APIs)

---

## LocalStorage Architecture

All application state is stored locally in the browser under versioned keys:

| Key | Purpose |
| --- | --- |
| `focusflow_schema_version` | Storage schema version for safe data validation |
| `focusflow_settings` | Timer durations, auto-start flags, and sound preferences |
| `focusflow_subjects` | User-created subjects, colors, and metadata |
| `focusflow_sessions` | Completed focus session records with subject snapshots |
| `focusflow_goals` | Daily and weekly study targets in minutes |
| `focusflow_timer_state` | Active/paused timer state, `targetEndTime` for refresh recovery, and subject snapshots |
| `focusflow_theme` | Selected UI theme (`light` or `dark`) |
| `focusflow_demo_mode` | Tracks explicit demo mode activation so sample data never leaks into fresh sessions |

---

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── analytics/
    │   │   └── ActivityHeatmap.tsx
    │   ├── common/
    │   │   ├── ConfirmDialog.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── SubjectModal.tsx
    │   │   └── ToastContainer.tsx
    │   └── layout/
    │       ├── AppShell.tsx
    │       ├── Sidebar.tsx
    │       └── TopBar.tsx
    ├── context/
    │   └── FocusFlowContext.tsx
    ├── pages/
    │   ├── AnalyticsPage.tsx
    │   ├── FocusTimerPage.tsx
    │   ├── GoalsPage.tsx
    │   ├── OverviewPage.tsx
    │   ├── SettingsPage.tsx
    │   ├── StudyHistoryPage.tsx
    │   └── SubjectsPage.tsx
    ├── services/
    │   └── storage.ts
    ├── types/
    │   └── index.ts
    └── utils/
        ├── analytics.ts
        ├── formatters.ts
        └── sound.ts
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (or Bun)
- npm, pnpm, or bun

### Installation & Development

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd focusflow

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

---

## Privacy & Offline Support

FOCUSFLOW runs entirely in your browser. It requires **no account, no database, no server, and no external API calls**. Your study history stays strictly on your device and can be exported at any time in JSON or CSV format.

---

## License

Apache-2.0
