import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useFocusFlow } from '../../context/FocusFlowContext';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ToastContainer } from '../common/ToastContainer';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { storageError, dismissStorageError } = useFocusFlow();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F7F8FC] text-[#202438] dark:bg-[#0F111A] dark:text-[#F1F3FA]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        {storageError && (
          <div
            role="alert"
            className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#F06565]/30 bg-[#F06565]/10 px-4 py-3 text-sm text-[#F06565] sm:mx-6 lg:mx-8"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <span>{storageError}</span>
            </div>
            <button
              type="button"
              onClick={dismissStorageError}
              className="rounded-lg p-1 hover:bg-[#F06565]/15"
              aria-label="Dismiss storage warning"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-6 pb-20 sm:px-6 md:pb-10 lg:px-8">
          {children}
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};
