/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FocusFlowProvider, useFocusFlow } from './context/FocusFlowContext';
import { AppShell } from './components/layout/AppShell';
import { OverviewPage } from './pages/OverviewPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { StudyHistoryPage } from './pages/StudyHistoryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { GoalsPage } from './pages/GoalsPage';
import { SettingsPage } from './pages/SettingsPage';

const ActivePageRouter: React.FC = () => {
  const { activePage } = useFocusFlow();

  switch (activePage) {
    case 'overview':
      return <OverviewPage />;
    case 'timer':
      return <FocusTimerPage />;
    case 'subjects':
      return <SubjectsPage />;
    case 'history':
      return <StudyHistoryPage />;
    case 'analytics':
      return <AnalyticsPage />;
    case 'goals':
      return <GoalsPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <OverviewPage />;
  }
};

export default function App() {
  return (
    <FocusFlowProvider>
      <AppShell>
        <ActivePageRouter />
      </AppShell>
    </FocusFlowProvider>
  );
}
