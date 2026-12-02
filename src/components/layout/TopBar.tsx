import React from 'react';
import { Menu, Moon, Settings, Sun } from 'lucide-react';
import { useFocusFlow } from '../../context/FocusFlowContext';
import { NavPage } from '../../types';
import { getDailyStudySeconds, getGoalProgress } from '../../utils/analytics';
import { formatDuration, formatLongHeaderDate, toLocalDateKey } from '../../utils/formatters';

const PAGE_TITLES: Record<NavPage, string> = {
  overview: 'Overview',
  timer: 'Focus Timer',
  subjects: 'Subjects',
  history: 'Study History',
  analytics: 'Analytics',
  goals: 'Goals',
  settings: 'Settings',
};

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const { activePage, setActivePage, sessions, goals, theme, toggleTheme } = useFocusFlow();

  const todayKey = toLocalDateKey();
  const todaySeconds = getDailyStudySeconds(sessions, todayKey);
  const dailyProgress = getGoalProgress(todaySeconds, goals.dailyTargetMinutes);
  const formattedDate = formatLongHeaderDate();

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E9EAF1] bg-white/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8 dark:border-[#26293B] dark:bg-[#171926]/90">
      {/* Left: Mobile menu control + Current Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9EAF1] text-[#202438] transition-colors hover:bg-[#F7F8FC] md:hidden dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-lg font-bold tracking-tight text-[#202438] sm:text-xl dark:text-[#F1F3FA]">
            {PAGE_TITLES[activePage]}
          </h1>
          <p className="hidden truncate text-xs text-[#85899B] sm:block dark:text-[#9CA1B8]">
            {formattedDate}
          </p>
        </div>
      </div>

      {/* Right: Daily progress indicator + Theme quick switch + Settings shortcut */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActivePage('goals')}
          className="hidden items-center gap-3 rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-1.5 text-left transition-colors hover:border-[#635BFF]/40 sm:flex dark:border-[#26293B] dark:bg-[#0F111A]"
          title="View daily and weekly study goals"
        >
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#85899B] dark:text-[#9CA1B8]">Daily goal</span>
              <span className="font-mono-tabular font-semibold text-[#202438] dark:text-[#F1F3FA]">
                {formatDuration(todaySeconds)} / {formatDuration(goals.dailyTargetMinutes * 60)}
              </span>
              <span className="font-mono-tabular text-[#635BFF] font-semibold">
                {dailyProgress.exactPercentage}%
              </span>
            </div>
            <div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-[#E9EAF1] dark:bg-[#26293B]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${dailyProgress.percentage}%`,
                  backgroundColor: dailyProgress.isAchieved ? '#22C58B' : '#635BFF',
                }}
              />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9EAF1] text-[#85899B] transition-colors hover:bg-[#F7F8FC] hover:text-[#202438] focus-visible:outline-2 focus-visible:outline-[#635BFF] dark:border-[#26293B] dark:text-[#9CA1B8] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        <button
          type="button"
          onClick={() => setActivePage('settings')}
          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-[#635BFF] ${
            activePage === 'settings'
              ? 'border-[#635BFF] bg-[#635BFF] text-white'
              : 'border-[#E9EAF1] text-[#85899B] hover:bg-[#F7F8FC] hover:text-[#202438] dark:border-[#26293B] dark:text-[#9CA1B8] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]'
          }`}
          aria-label="Open Settings"
          title="Settings"
        >
          <Settings className="h-4.5 w-4.5" />
        </button>
      </div>
    </header>
  );
};
