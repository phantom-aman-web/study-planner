import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthModal } from './components/auth/AuthModal';
import { Loader2, BookOpen } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeView, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 p-8 rounded-3xl bg-white shadow-soft border border-gray-100 animate-pulse-subtle">
          <div className="w-12 h-12 rounded-2xl bg-charcoal-800 flex items-center justify-center text-white font-extrabold shadow-sm">
            <BookOpen className="w-6 h-6 text-yellow-300" />
          </div>
          <div className="flex items-center gap-2 text-charcoal-900 font-bold text-sm">
            <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
            <span>Loading StudyFlow Session...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-charcoal-900 font-sans selection:bg-yellow-200">
      {activeView === 'landing' ? <LandingPage /> : <DashboardPage />}
      
      {/* Global Supabase Auth Modal Overlay */}
      <AuthModal />
    </div>
  );
};

export function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ToastProvider>
  );
}

export default App;
