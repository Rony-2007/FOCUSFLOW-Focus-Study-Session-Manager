import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { SUBJECT_COLOR_PALETTE } from '../../services/storage';
import { Subject } from '../../types';
import { useFocusFlow } from '../../context/FocusFlowContext';

interface SubjectModalProps {
  isOpen: boolean;
  editingSubject?: Subject | null;
  onClose: () => void;
  onSaved?: (subject: Subject) => void;
}

export const SubjectModal: React.FC<SubjectModalProps> = ({
  isOpen,
  editingSubject,
  onClose,
  onSaved,
}) => {
  const { addSubject, updateSubject, addToast } = useFocusFlow();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(SUBJECT_COLOR_PALETTE[0]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingSubject) {
        setName(editingSubject.name);
        setDescription(editingSubject.description ?? '');
        setColor(editingSubject.color);
      } else {
        setName('');
        setDescription('');
        setColor(SUBJECT_COLOR_PALETTE[0]);
      }
      setError(null);
    }
  }, [isOpen, editingSubject]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (editingSubject) {
      const res = updateSubject(editingSubject.id, { name, description, color });
      if (!res.ok) {
        setError(res.error ?? 'Could not update subject.');
        return;
      }
      addToast({ type: 'success', title: 'Subject updated', description: name.trim() });
      onClose();
    } else {
      const res = addSubject({ name, description, color });
      if (!res.ok || !res.subject) {
        setError(res.error ?? 'Could not create subject.');
        return;
      }
      addToast({ type: 'success', title: 'Subject added', description: res.subject.name });
      onSaved?.(res.subject);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E9EAF1] bg-white p-6 shadow-xl dark:border-[#26293B] dark:bg-[#171926]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3
            id="subject-modal-title"
            className="font-display text-lg font-semibold text-[#202438] dark:text-[#F1F3FA]"
          >
            {editingSubject ? 'Edit Subject' : 'Create New Subject'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#85899B] transition-colors hover:bg-[#F7F8FC] hover:text-[#202438] dark:hover:bg-[#222538] dark:hover:text-[#F1F3FA]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="subject-name-input"
              className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]"
            >
              Subject Name <span className="text-[#F06565]">*</span>
            </label>
            <input
              id="subject-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Organic Chemistry"
              maxLength={60}
              autoFocus
              className="mt-1.5 w-full rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 text-sm text-[#202438] placeholder-[#85899B] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA] dark:focus:bg-[#171926]"
            />
          </div>

          <div>
            <label
              htmlFor="subject-desc-input"
              className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]"
            >
              Description <span className="text-xs font-normal text-[#85899B]">(Optional)</span>
            </label>
            <textarea
              id="subject-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key topics, textbook chapters, or exam prep notes"
              rows={2}
              maxLength={160}
              className="mt-1.5 w-full resize-none rounded-xl border border-[#E9EAF1] bg-[#F7F8FC] px-3.5 py-2.5 text-sm text-[#202438] placeholder-[#85899B] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-[#26293B] dark:bg-[#0F111A] dark:text-[#F1F3FA] dark:focus:bg-[#171926]"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#202438] dark:text-[#F1F3FA]">
              Subject Color
            </span>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {SUBJECT_COLOR_PALETTE.map((swatch) => {
                const selected = color === swatch;
                return (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setColor(swatch)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] ${
                      selected ? 'ring-2 ring-[#202438] ring-offset-2 dark:ring-white dark:ring-offset-[#171926]' : ''
                    }`}
                    style={{ backgroundColor: swatch }}
                    aria-label={`Select color ${swatch}`}
                    aria-pressed={selected}
                  >
                    {selected && <Check className="h-4 w-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#F06565]/10 px-3.5 py-2.5 text-xs font-medium text-[#F06565]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-[#E9EAF1] px-4 py-2 text-sm font-medium text-[#202438] transition-colors hover:bg-[#F7F8FC] whitespace-nowrap shrink-0 dark:border-[#26293B] dark:text-[#F1F3FA] dark:hover:bg-[#222538]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-[#635BFF] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#5249F5] whitespace-nowrap shrink-0"
            >
              {editingSubject ? 'Save Changes' : 'Add Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
