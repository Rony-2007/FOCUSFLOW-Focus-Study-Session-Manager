import React, { useMemo, useState } from 'react';
import { BookOpen, Edit3, Play, Plus, Trash2 } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { Subject } from '../types';
import { getSubjectBreakdown, getTotalStudySeconds } from '../utils/analytics';
import { formatDisplayDate, formatDuration } from '../utils/formatters';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { SubjectModal } from '../components/common/SubjectModal';

export const SubjectsPage: React.FC = () => {
  const {
    subjects,
    sessions,
    deleteSubject,
    selectSubjectForTimer,
    setActivePage,
    addToast,
  } = useFocusFlow();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  const totalStudySeconds = useMemo(() => getTotalStudySeconds(sessions), [sessions]);

  const breakdownMap = useMemo(() => {
    const items = getSubjectBreakdown(sessions, subjects);
    return new Map(items.map((item) => [item.subjectId, item]));
  }, [sessions, subjects]);

  const archivedSubjects = useMemo(() => {
    const activeIds = new Set(subjects.map((s) => s.id));
    return getSubjectBreakdown(sessions, subjects).filter((item) => !activeIds.has(item.subjectId));
  }, [sessions, subjects]);

  const handleConfirmDelete = () => {
    if (!deletingSubject) return;
    deleteSubject(deletingSubject.id);
    addToast({
      type: 'info',
      title: 'Subject deleted',
      description: `"${deletingSubject.name}" was removed. Historical study records have been preserved.`,
    });
    setDeletingSubject(null);
  };

  const handleStartSubjectTimer = (subjectId: string) => {
    selectSubjectForTimer(subjectId);
    setActivePage('timer');
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#202438] dark:text-[#F1F3FA]">
            Your Study Subjects
          </h2>
          <p className="mt-0.5 text-sm text-[#85899B] dark:text-[#9CA1B8]">
            Organize courses and topics to track dedicated focus hours across each subject.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingSubject(null);
            setModalOpen(true);
          }}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#5249F5] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects created yet"
          description="Add your first subject—such as Mathematics, Biology, or Algorithms—to organize your study sessions and track subject-wise analytics."
          actionLabel="Add Your First Subject"
          onAction={() => {
            setEditingSubject(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => {
            const stats = breakdownMap.get(subject.id);
            const subjectSeconds = stats?.totalSeconds ?? 0;
            const sessionCount = stats?.sessionCount ?? 0;
            const percentage =
              totalStudySeconds > 0
                ? Math.round((subjectSeconds / totalStudySeconds) * 1000) / 10
                : 0;

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E9EAF1] bg-white p-5 transition-colors hover:border-[#635BFF]/35 dark:border-[#26293B] dark:bg-[#171926]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-[4px]"
                        style={{ backgroundColor: subject.color }}
                      />
                      <h3 className="truncate font-display text-base font-semibold text-[#202438] dark:text-[#F1F3FA]">
                        {subject.name}
                      </h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartSubjectTimer(subject.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#635BFF] transition-colors hover:bg-[#635BFF]/10"
                        title={`Start focus session for ${subject.name}`}
                        aria-label={`Start focus session for ${subject.name}`}
                      >
                        <Play className="h-4 w-4 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSubject(subject);
                          setModalOpen(true);
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85899B] transition-colors hover:bg-[#F7F8FC] hover:text-[#202438] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
                        title={`Edit ${subject.name}`}
                        aria-label={`Edit ${subject.name}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingSubject(subject)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85899B] transition-colors hover:bg-[#F06565]/10 hover:text-[#F06565]"
                        title={`Delete ${subject.name}`}
                        aria-label={`Delete ${subject.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {subject.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#85899B] dark:text-[#9CA1B8]">
                      {subject.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t border-[#E9EAF1] pt-4 dark:border-[#26293B]">
                  <div className="grid grid-cols-3 gap-2 text-left">
                    <div>
                      <span className="block text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
                        Study Time
                      </span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                        {formatDuration(subjectSeconds)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
                        Sessions
                      </span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                        {sessionCount}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
                        Share
                      </span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
                        {percentage}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F7F8FC] dark:bg-[#0F111A]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, percentage)}%`,
                        backgroundColor: subject.color,
                      }}
                    />
                  </div>

                  <p className="mt-2.5 text-[11px] text-[#85899B] dark:text-[#9CA1B8]">
                    Added {formatDisplayDate(subject.createdAt)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Archived / Deleted Subjects Preserved in History */}
      {archivedSubjects.length > 0 && (
        <section className="rounded-2xl border border-[#E9EAF1] bg-white p-6 dark:border-[#26293B] dark:bg-[#171926]">
          <h3 className="font-display text-sm font-semibold text-[#202438] dark:text-[#F1F3FA]">
            Deleted Subjects Preserved in History
          </h3>
          <p className="mt-1 text-xs text-[#85899B] dark:text-[#9CA1B8]">
            Historical study sessions for deleted subjects remain intact in your analytics and history.
          </p>
          <div className="mt-4 divide-y divide-[#E9EAF1] dark:divide-[#26293B]">
            {archivedSubjects.map((item) => (
              <div
                key={item.subjectKey}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-[3px]"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium text-[#202438] dark:text-[#F1F3FA]">
                    {item.name}
                  </span>
                  <span className="text-xs text-[#85899B]">(Deleted)</span>
                </div>
                <span className="font-mono-tabular text-xs text-[#85899B] dark:text-[#9CA1B8]">
                  {formatDuration(item.totalSeconds)} · {item.sessionCount}{' '}
                  {item.sessionCount === 1 ? 'session' : 'sessions'} · {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <SubjectModal
        isOpen={modalOpen}
        editingSubject={editingSubject}
        onClose={() => {
          setModalOpen(false);
          setEditingSubject(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingSubject)}
        title="Delete Subject?"
        description={
          deletingSubject
            ? `Are you sure you want to delete "${deletingSubject.name}"? Your past study sessions and analytics for this subject will be preserved.`
            : ''
        }
        confirmLabel="Delete Subject"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingSubject(null)}
      />
    </div>
  );
};
