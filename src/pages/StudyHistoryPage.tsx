import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  History,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { StudySession } from '../types';
import {
  formatDisplayDate,
  formatDuration,
  formatTimeOfDay,
  getLocalMonthBounds,
  getLocalWeekBounds,
  toLocalDateKey,
} from '../utils/formatters';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';

type DateScope = 'all' | 'week' | 'month' | 'custom';
type SortOrder = 'recent' | 'oldest' | 'longest' | 'shortest';

export const StudyHistoryPage: React.FC = () => {
  const { sessions, subjects, deleteSession, setActivePage, addToast } = useFocusFlow();

  const [dateScope, setDateScope] = useState<DateScope>('all');
  const [customDate, setCustomDate] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('recent');
  const [deletingSession, setDeletingSession] = useState<StudySession | null>(null);

  const activeSubjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  // Unique subjects appearing across active list + historical sessions
  const filterSubjectOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string; isDeleted: boolean }>();
    for (const s of subjects) {
      map.set(s.id, { id: s.id, name: s.name, isDeleted: false });
    }
    for (const sess of sessions) {
      if (!map.has(sess.subjectId)) {
        map.set(sess.subjectId, {
          id: sess.subjectId,
          name: sess.subjectNameSnapshot,
          isDeleted: true,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [subjects, sessions]);

  const filteredSessions = useMemo(() => {
    const weekKeys = new Set(getLocalWeekBounds().dateKeys);
    const { prefix: monthPrefix } = getLocalMonthBounds();
    const query = searchQuery.trim().toLowerCase();

    const filtered = sessions.filter((sess) => {
      if (selectedSubjectId !== 'all' && sess.subjectId !== selectedSubjectId) {
        return false;
      }
      if (dateScope === 'week' && !weekKeys.has(sess.date)) {
        return false;
      }
      if (dateScope === 'month' && !sess.date.startsWith(monthPrefix)) {
        return false;
      }
      if (dateScope === 'custom' && customDate && sess.date !== customDate) {
        return false;
      }
      if (query && !sess.subjectNameSnapshot.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'recent') {
        return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
      }
      if (sortOrder === 'oldest') {
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      }
      if (sortOrder === 'longest') {
        return b.durationSeconds - a.durationSeconds;
      }
      return a.durationSeconds - b.durationSeconds;
    });
  }, [sessions, selectedSubjectId, dateScope, customDate, searchQuery, sortOrder]);

  const filteredTotalSeconds = useMemo(
    () => filteredSessions.reduce((acc, s) => acc + s.durationSeconds, 0),
    [filteredSessions]
  );

  const hasActiveFilters =
    dateScope !== 'all' || selectedSubjectId !== 'all' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setDateScope('all');
    setCustomDate('');
    setSelectedSubjectId('all');
    setSearchQuery('');
  };

  const handleConfirmDelete = () => {
    if (!deletingSession) return;
    deleteSession(deletingSession.id);
    addToast({
      type: 'info',
      title: 'Session deleted',
      description: 'Study history and analytics have been updated.',
    });
    setDeletingSession(null);
  };

  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No study history yet"
        description="Once you complete a Pomodoro focus session, every detail—subject, date, start time, and duration—will appear here."
        actionLabel="Start Your First Focus Session"
        onAction={() => setActivePage('timer')}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter & Sort Controls */}
      <section className="rounded-2xl border border-[#E9EAF1] bg-white p-5 dark:border-[#26293B] dark:bg-[#171926]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Date Scope Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex flex-wrap rounded-xl bg-[#F7F8FC] p-1 dark:bg-[#0F111A]"
              role="group"
              aria-label="Date range filter"
            >
              {(
                [
                  { id: 'all', label: 'All Time' },
                  { id: 'week', label: 'Current Week' },
                  { id: 'month', label: 'Current Month' },
                  { id: 'custom', label: 'Specific Date' },
                ] as Array<{ id: DateScope; label: string }>
              ).map((tab) => {
                const active = dateScope === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setDateScope(tab.id);
                      if (tab.id === 'custom' && !customDate) {
                        setCustomDate(toLocalDateKey());
                      }
                    }}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#202438] shadow-sm dark:bg-[#171926] dark:text-[#F1F3FA]'
                        : 'text-[#85899B] hover:text-[#202438] dark:text-[#9CA1B8] dark:hover:text-[#F1F3FA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {dateScope === 'custom' && (
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                aria-label="Filter by specific date"
                className="min-h-[38px] rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3 py-1.5 text-xs text-[#202438] focus:border-[#635BFF] focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
            )}
          </div>

          {/* Search, Subject Filter, and Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#85899B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subject..."
                aria-label="Search sessions by subject"
                className="min-h-[38px] w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] py-1.5 pr-3 pl-9 text-xs text-[#202438] placeholder-[#85899B] focus:border-[#635BFF] focus:bg-white focus:outline-none sm:w-44 dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
              />
            </div>

            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              aria-label="Filter by subject"
              className="min-h-[38px] rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#202438] focus:border-[#635BFF] focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
            >
              <option value="all">All Subjects</option>
              {filterSubjectOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                  {opt.isDeleted ? ' (Deleted)' : ''}
                </option>
              ))}
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              aria-label="Sort study sessions"
              className="min-h-[38px] rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3 py-1.5 text-xs font-medium text-[#202438] focus:border-[#635BFF] focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA]"
            >
              <option value="recent">Most recent</option>
              <option value="oldest">Oldest</option>
              <option value="longest">Longest duration</option>
              <option value="shortest">Shortest duration</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#E9EAF1] px-3 py-1.5 text-xs font-medium text-[#85899B] transition-colors hover:text-[#202438] whitespace-nowrap shrink-0 dark:border-[#26293B] dark:hover:text-[#F1F3FA]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E9EAF1] pt-3.5 text-xs text-[#85899B] dark:border-[#26293B] dark:text-[#9CA1B8]">
          <span>
            Showing{' '}
            <strong className="font-mono-tabular font-semibold text-[#202438] dark:text-[#F1F3FA]">
              {filteredSessions.length}
            </strong>{' '}
            {filteredSessions.length === 1 ? 'session' : 'sessions'}
          </span>
          <span>
            Total focused time:{' '}
            <strong className="font-mono-tabular font-semibold text-[#202438] dark:text-[#F1F3FA]">
              {formatDuration(filteredTotalSeconds)}
            </strong>
          </span>
        </div>
      </section>

      {/* Results Table or Empty Filter State */}
      {filteredSessions.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No sessions match your filters"
          description="Try selecting a wider date range or clearing your subject filter."
          actionLabel="Clear All Filters"
          onAction={resetFilters}
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-[#E9EAF1] bg-white dark:border-[#26293B] dark:bg-[#171926]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E9EAF1] bg-[#F7F8FC]/70 text-xs font-medium text-[#85899B] dark:border-[#26293B] dark:bg-[#0F111A]/60 dark:text-[#9CA1B8]">
                  <th className="px-5 py-3.5 font-medium">Subject</th>
                  <th className="px-4 py-3.5 font-medium">Date</th>
                  <th className="px-4 py-3.5 font-medium">Start Time</th>
                  <th className="px-4 py-3.5 text-right font-medium">Duration</th>
                  <th className="px-4 py-3.5 text-right font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EAF1] dark:divide-[#26293B]">
                {filteredSessions.map((session) => {
                  const activeSubject = activeSubjectMap.get(session.subjectId);
                  const isDeleted = !activeSubject;
                  const displayColor = activeSubject?.color ?? session.subjectColorSnapshot;
                  return (
                    <tr
                      key={session.id}
                      className="transition-colors hover:bg-[#F7F8FC]/60 dark:hover:bg-[#0F111A]/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                            style={{ backgroundColor: displayColor }}
                          />
                          <span className="font-medium text-[#202438] dark:text-[#F1F3FA]">
                            {session.subjectNameSnapshot}
                          </span>
                          {isDeleted && (
                            <span className="text-xs text-[#85899B] dark:text-[#9CA1B8]">
                              (Deleted)
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#85899B] whitespace-nowrap dark:text-[#9CA1B8]">
                        {formatDisplayDate(session.date)}
                      </td>
                      <td className="px-4 py-3.5 font-mono-tabular text-xs text-[#85899B] whitespace-nowrap dark:text-[#9CA1B8]">
                        {formatTimeOfDay(session.startTime)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-tabular font-semibold text-[#202438] whitespace-nowrap dark:text-[#F1F3FA]">
                        {formatDuration(session.durationSeconds)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#22C58B]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Completed</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDeletingSession(session)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#85899B] transition-colors hover:bg-[#F06565]/10 hover:text-[#F06565]"
                          title="Delete session record"
                          aria-label={`Delete ${session.subjectNameSnapshot} session`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingSession)}
        title="Delete Study Session?"
        description={
          deletingSession
            ? `Are you sure you want to delete this ${formatDuration(
                deletingSession.durationSeconds
              )} session for "${deletingSession.subjectNameSnapshot}"? All dashboard statistics and charts will update automatically.`
            : ''
        }
        confirmLabel="Delete Record"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingSession(null)}
      />
    </div>
  );
};
