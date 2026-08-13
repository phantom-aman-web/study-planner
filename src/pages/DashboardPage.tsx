import React from 'react';
import { Sidebar } from '../components/dashboard/Sidebar';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { MetricCard } from '../components/dashboard/MetricCard';
import { SubjectCalendarWidget } from '../components/dashboard/SubjectCalendarWidget';
import { AssignmentTimeline } from '../components/dashboard/AssignmentTimeline';
import { PomodoroTimer } from '../components/dashboard/PomodoroTimer';
import { SubjectOverview } from '../components/dashboard/SubjectOverview';
import { QuickAddModal } from '../components/dashboard/QuickAddModal';
import { ConfirmDeleteModal } from '../components/dashboard/ConfirmDeleteModal';
import { NextActionWidget } from '../components/dashboard/NextActionWidget';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

import { CoursesView } from '../components/dashboard/views/CoursesView';
import { CalendarView } from '../components/dashboard/views/CalendarView';
import { FocusTimerView } from '../components/dashboard/views/FocusTimerView';
import { GradebookView } from '../components/dashboard/views/GradebookView';
import { SettingsView } from '../components/dashboard/views/SettingsView';
import { AnalyticsView } from '../components/dashboard/views/AnalyticsView';

import { useApp } from '../context/AppContext';

export const DashboardPage: React.FC = () => {
  const {
    activeNavTab,
    setActiveNavTab,
    setQuickAddModalOpen,
    totalTasksCount,
    completedTasksCount,
    completionPercentage,
    tasks,
    todayFocusMinutes,
    todaySessionCount,
    calculatedGpa,
    user,
    tasksLoading,
    coursesLoading,
    gradesLoading,
  } = useApp();

  const isDataLoading = tasksLoading || coursesLoading || gradesLoading;

  const focusHours = Math.floor(todayFocusMinutes / 60);
  const focusMins = todayFocusMinutes % 60;
  const focusLabel =
    todayFocusMinutes === 0
      ? '0m'
      : focusHours > 0
      ? `${focusHours}h ${focusMins}m`
      : `${focusMins}m`;

  const overdueCount = tasks.filter(
    (t) => t.dueAt && new Date(t.dueAt) < new Date() && t.status !== 'completed'
  ).length;

  const renderActiveViewContent = () => {
    switch (activeNavTab) {
      case 'courses':
        return <CoursesView />;
      case 'calendar':
        return <CalendarView />;
      case 'timer':
        return <FocusTimerView />;
      case 'gradebook':
        return <GradebookView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView />;
      case 'dashboard':
      default:
        return (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Header Area */}
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 tracking-tight">
                Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user.name.split(' ')[0]}
              </h1>
              <p className="text-sm text-gray-500 mt-1">Here is your study overview for today.</p>
            </div>

            {/* GRID ROW 1: Quick Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <MetricCard
                title="Tasks Completed"
                value={`${completionPercentage}%`}
                percentage={completionPercentage}
                subtitle={`${completedTasksCount}/${totalTasksCount} done`}
                change={`${totalTasksCount > 0 ? '+' : ''}${completionPercentage}%`}
                isPositive={completionPercentage >= 50 || totalTasksCount === 0}
                variant="pastel-yellow"
                iconType="progress"
                onDetailsClick={() => setQuickAddModalOpen(true)}
              />

              <MetricCard
                title="Focus Time"
                value={focusLabel}
                percentage={Math.min(100, Math.round((todayFocusMinutes / 120) * 100))}
                subtitle={`${todaySessionCount} sessions today`}
                change={todaySessionCount > 0 ? `+${todaySessionCount}` : '0 sessions'}
                isPositive={todaySessionCount > 0}
                variant="pastel-pink"
                iconType="attendance"
                onDetailsClick={() => setActiveNavTab('timer')}
              />

              <MetricCard
                title="Current GPA"
                value={calculatedGpa !== null ? calculatedGpa.toFixed(2) : '—'}
                percentage={calculatedGpa !== null ? Math.round((calculatedGpa / 4.0) * 100) : 0}
                subtitle={
                  calculatedGpa !== null
                    ? `Target: ${user.targetGpa?.toFixed(2) ?? '3.80'}`
                    : 'No grades yet'
                }
                change={calculatedGpa !== null ? `${calculatedGpa >= (user.targetGpa ?? 3.8) ? '+' : ''}${(calculatedGpa - (user.targetGpa ?? 3.8)).toFixed(2)}` : '—'}
                isPositive={calculatedGpa !== null && calculatedGpa >= (user.targetGpa ?? 3.8)}
                variant="pastel-lavender"
                iconType="assignment"
                onDetailsClick={() => setActiveNavTab('gradebook')}
              />

              <MetricCard
                title="Overdue Tasks"
                value={overdueCount.toString()}
                percentage={overdueCount > 0 ? 100 : 0}
                subtitle="Requires attention"
                change={overdueCount > 0 ? `-${overdueCount}` : 'All caught up'}
                isPositive={overdueCount === 0}
                variant="pastel-yellow"
                iconType="progress" // using existing icon
                onDetailsClick={() => setActiveNavTab('calendar')}
              />
            </div>

            {/* GRID ROW 2: Next Action & Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 flex flex-col">
                <NextActionWidget />
              </div>
              <div className="lg:col-span-8 flex flex-col">
                <SubjectCalendarWidget />
              </div>
            </div>

            {/* GRID ROW 3: Tasks & Courses */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 flex flex-col">
                <AssignmentTimeline />
              </div>
              <div className="lg:col-span-5 flex flex-col">
                <SubjectOverview />
              </div>
            </div>
            
            {/* GRID ROW 4: Focus Timer (Bottom) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 flex flex-col">
                <PomodoroTimer />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Minimal Collapsible Sidebar (Left) */}
      <Sidebar />

      {/* Main Content View */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar">
        
        {/* Header Bar */}
        <DashboardHeader />

        {/* Dashboard Dynamic Content Area */}
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {isDataLoading ? (
            <div className="space-y-6 animate-fadeIn">
              <LoadingSkeleton className="h-24 w-1/3 mb-8" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <LoadingSkeleton count={4} className="h-32" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <LoadingSkeleton className="lg:col-span-4 h-64" />
                <LoadingSkeleton className="lg:col-span-8 h-64" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <LoadingSkeleton className="lg:col-span-7 h-96" />
                <LoadingSkeleton className="lg:col-span-5 h-96" />
              </div>
            </div>
          ) : (
            renderActiveViewContent()
          )}
        </main>

      </div>

      {/* Modals */}
      <QuickAddModal />
      <ConfirmDeleteModal />

    </div>
  );
};
