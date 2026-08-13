import React from 'react';
import { useApp } from '../../context/AppContext';
import { BookOpen } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveView } = useApp();

  return (
    <footer className="bg-charcoal-900 text-white py-12 border-t border-charcoal-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center text-charcoal-900 font-extrabold">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">StudyFlow</span>
          <span className="text-xs text-gray-400 ml-2">© 2026 StudyFlow Inc. All rights reserved.</span>
        </div>

        <div className="flex items-center gap-6 text-xs text-gray-400">
          <button onClick={() => setActiveView('landing')} className="hover:text-white transition-colors">Privacy Policy</button>
          <button onClick={() => setActiveView('landing')} className="hover:text-white transition-colors">Terms of Service</button>
          <button onClick={() => setActiveView('dashboard')} className="hover:text-white transition-colors">Dashboard Demo</button>
        </div>

      </div>
    </footer>
  );
};
