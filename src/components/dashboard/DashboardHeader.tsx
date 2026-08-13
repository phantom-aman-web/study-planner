import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Bell, Calendar as CalendarIcon, ArrowLeft, Settings, LogOut, User, ChevronDown } from 'lucide-react';
import { Avatar } from '../ui/Avatar';

export const DashboardHeader: React.FC = () => {
  const { setActiveView, setActiveNavTab, user, logout, session } = useApp();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Close menu on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="h-16 bg-white border-b border-gray-100 px-6 flex items-center justify-between sticky top-0 z-20">
      
      {/* Title & Date */}
      <div>
        <h1 className="text-lg font-extrabold text-charcoal-900 tracking-tight">StudyFlow</h1>
        <p className="text-xs font-semibold text-gray-400 flex items-center gap-1.5 mt-0.5">
          <CalendarIcon className="w-3.5 h-3.5" />
          {todayStr}
        </p>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        
        {/* Back to Landing (only when not authenticated) */}
        {!session && (
          <button
            onClick={() => setActiveView('landing')}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-charcoal-900 bg-gray-100 hover:bg-gray-200/70 px-3 py-2 rounded-full transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Landing Page
          </button>
        )}

        {/* Notifications Bell */}
        <button 
          aria-label="Notifications"
          className="relative w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200/70 flex items-center justify-center text-charcoal-800 transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        {/* Profile Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setProfileMenuOpen((p) => !p)}
            aria-expanded={profileMenuOpen}
            aria-haspopup="true"
            className="flex items-center gap-2 pl-2 border-l border-gray-100 hover:opacity-80 transition-opacity focus:outline-none"
          >
            <Avatar src={user.avatarUrl} alt={user.name} size="sm" status="online" />
            <div className="hidden lg:flex flex-col items-start">
              <span className="text-xs font-bold text-charcoal-900 leading-tight">{user.name}</span>
              <span className="text-[10px] font-semibold text-gray-400 leading-tight">{user.role || 'Student'}</span>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown */}
          {profileMenuOpen && (
            <div 
              role="menu"
              className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-soft-lg border border-gray-100 py-1.5 z-50 animate-fadeIn"
            >
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-xs font-bold text-charcoal-900 truncate">{user.name}</p>
                <p className="text-[10px] text-gray-400 truncate">{user.email || 'student@university.edu'}</p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold text-gray-500 pt-1 border-t border-gray-50">
                  <span>Major: {user.role || 'Student'}</span>
                  <span className="text-amber-600 font-bold">Target: {user.targetGpa ? user.targetGpa.toFixed(2) : '3.80'}</span>
                </div>
              </div>
              
              <button
                role="menuitem"
                onClick={() => { setProfileMenuOpen(false); setActiveNavTab('settings'); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-charcoal-800 hover:bg-gray-50 transition-colors text-left"
              >
                <User className="w-4 h-4 text-gray-400" />
                Profile & Settings
              </button>
              
              <button
                role="menuitem"
                onClick={() => { setProfileMenuOpen(false); setActiveNavTab('settings'); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-charcoal-800 hover:bg-gray-50 transition-colors text-left"
              >
                <Settings className="w-4 h-4 text-gray-400" />
                Preferences
              </button>

              <div className="border-t border-gray-100 mt-1 pt-1">
                <button
                  role="menuitem"
                  onClick={async () => { setProfileMenuOpen(false); await logout(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

    </header>
  );
};
