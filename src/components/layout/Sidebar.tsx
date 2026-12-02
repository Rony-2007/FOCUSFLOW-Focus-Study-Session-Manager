import React from 'react';
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutDashboard,
  Settings,
  Target,
  Timer,
  X,
} from 'lucide-react';
import { useFocusFlow } from '../../context/FocusFlowContext';
import { NavPage } from '../../types';
import { formatCountdown } from '../../utils/formatters';

interface NavItem {
  id: NavPage;
  label: string;
  icon: React.FC<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'timer', label: 'Focus Timer', icon: Timer },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'history', label: 'Study History', icon: History },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { activePage, setActivePage, timerState, displaySeconds } = useFocusFlow();

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    onCloseMobile();
  };

  const showLiveTimerShortcut =
    activePage !== 'timer' && (timerState.status === 'running' || timerState.status === 'paused');

  const navContent = (isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-[#E9EAF1] px-4 dark:border-[#26293B] ${
            collapsed && !isMobileDrawer ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#635BFF] rounded-lg"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#635BFF] text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15.5 14" />
              </svg>
            </span>
            {(!collapsed || isMobileDrawer) && (
              <span className="font-display text-base font-bold tracking-tight text-[#202438] whitespace-nowrap dark:text-[#F1F3FA]">
                FOCUSFLOW
              </span>
            )}
          </button>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-2 text-[#85899B] hover:bg-[#F7F8FC] hover:text-[#202438] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden rounded-lg p-1.5 text-[#85899B] transition-colors hover:bg-[#F7F8FC] hover:text-[#202438] lg:inline-flex dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1 px-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                title={collapsed && !isMobileDrawer ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#635BFF] ${
                  collapsed && !isMobileDrawer ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-[#635BFF] text-white'
                    : 'text-[#85899B] hover:bg-[#F7F8FC] hover:text-[#202438] dark:text-[#9CA1B8] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {(!collapsed || isMobileDrawer) && (
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom area: Active timer quick-jump or expand button */}
      <div className="space-y-3 p-3">
        {showLiveTimerShortcut && (!collapsed || isMobileDrawer) && (
          <button
            type="button"
            onClick={() => handleNavigate('timer')}
            className="w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] p-3 text-left transition-colors hover:border-[#635BFF]/40 dark:border-[#26293B] dark:bg-[#0F111A]"
          >
            <div className="flex items-center justify-between text-xs text-[#85899B] dark:text-[#9CA1B8]">
              <span>
                {timerState.mode === 'focus'
                  ? 'Focus session'
                  : timerState.mode === 'short_break'
                  ? 'Short break'
                  : 'Long break'}
              </span>
              <span>{timerState.status === 'running' ? 'Running' : 'Paused'}</span>
            </div>
            <div className="mt-1 font-mono-tabular text-lg font-semibold text-[#635BFF]">
              {formatCountdown(displaySeconds)}
            </div>
          </button>
        )}

        {collapsed && !isMobileDrawer && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden w-full items-center justify-center rounded-xl p-2.5 text-[#85899B] transition-colors hover:bg-[#F7F8FC] hover:text-[#202438] lg:flex dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E9EAF1] bg-white transition-all duration-200 md:block dark:border-[#26293B] dark:bg-[#171926] ${
          collapsed ? 'w-[72px]' : 'w-[244px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#E9EAF1] bg-white shadow-xl dark:border-[#26293B] dark:bg-[#171926]">
            {navContent(true)}
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (5 core destinations; Settings & Goals accessible via top bar / drawer) */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-30 flex h-14 items-center justify-around border-t border-[#E9EAF1] bg-white/95 px-2 backdrop-blur-sm md:hidden dark:border-[#26293B] dark:bg-[#171926]/95"
        aria-label="Mobile navigation"
      >
        {[
          { id: 'overview' as NavPage, label: 'Overview', icon: LayoutDashboard },
          { id: 'timer' as NavPage, label: 'Timer', icon: Timer },
          { id: 'subjects' as NavPage, label: 'Subjects', icon: BookOpen },
          { id: 'history' as NavPage, label: 'History', icon: History },
          { id: 'analytics' as NavPage, label: 'Analytics', icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-[#635BFF]'
                  : 'text-[#85899B] hover:text-[#202438] dark:text-[#9CA1B8] dark:hover:text-[#F1F3FA]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
