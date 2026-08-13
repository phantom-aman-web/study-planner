import React from 'react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Avatar';
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar as CalendarIcon, 
  Timer, 
  GraduationCap, 
  Plus, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  BarChart3
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { 
    sidebarCollapsed, 
    toggleSidebar, 
    activeNavTab, 
    setActiveNavTab, 
    setQuickAddModalOpen,
    setActiveView,
    logout,
    user,
    session
  } = useApp();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'timer', label: 'Focus Timer', icon: Timer },
    { id: 'gradebook', label: 'Gradebook', icon: GraduationCap },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`relative bg-white border-r border-gray-100 flex flex-col justify-between transition-all duration-300 z-30 ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Collapse Toggle Floating Button */}
      <button
        aria-label={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        onClick={toggleSidebar}
        className="absolute -right-3 top-7 w-6 h-6 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-charcoal-900 transition-colors z-40 focus:outline-none focus:ring-2 focus:ring-charcoal-900"
        title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Top Header / Logo */}
      <div>
        <div className="h-20 flex items-center px-6 border-b border-gray-50">
          <div 
            className="flex items-center gap-3 cursor-pointer overflow-hidden group"
            onClick={() => {
              if (session) {
                setActiveNavTab('dashboard');
              } else {
                setActiveView('landing');
              }
            }}
          >
            <div className="w-9 h-9 rounded-xl bg-charcoal-800 flex-shrink-0 flex items-center justify-center text-white font-extrabold shadow-sm group-hover:scale-105 transition-transform">
              <span className="text-yellow-300 font-bold text-lg">S</span>
            </div>
            {!sidebarCollapsed && (
              <span className="text-xl font-extrabold text-charcoal-900 tracking-tight whitespace-nowrap">
                StudyFlow
              </span>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1.5">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Main Menu
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNavTab === item.id;
            return (
              <div key={item.id} className="relative group/tooltip">
                <button
                  onClick={() => setActiveNavTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-pastel-yellowLight text-charcoal-900 shadow-sm ring-1 ring-yellow-200/60 font-bold'
                      : 'text-gray-500 hover:text-charcoal-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-charcoal-900' : 'text-gray-400'}`} />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>

                {/* Floating Tooltip when collapsed */}
                {sidebarCollapsed && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-lg bg-charcoal-900 text-white text-xs font-bold whitespace-nowrap opacity-0 pointer-events-none group-hover/tooltip:opacity-100 transition-opacity shadow-md z-50">
                    {item.label}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="p-4 border-t border-gray-50 space-y-4">
        {/* Quick Add Button */}
        <div className="relative group/tooltip">
          <button
            onClick={() => setQuickAddModalOpen(true)}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-charcoal-800 text-white font-semibold text-sm shadow-soft hover:bg-charcoal-900 transition-all active:scale-95 ${
              sidebarCollapsed ? 'px-0' : 'px-4'
            }`}
          >
            <Plus className="w-5 h-5 text-yellow-300" />
            {!sidebarCollapsed && <span>Quick Add</span>}
          </button>
          {sidebarCollapsed && (
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-lg bg-charcoal-900 text-white text-xs font-bold whitespace-nowrap opacity-0 pointer-events-none group-hover/tooltip:opacity-100 transition-opacity shadow-md z-50">
              Quick Add Task
            </div>
          )}
        </div>

        {/* User Profile Card */}
        <div className={`flex items-center justify-between p-2 rounded-xl bg-gray-50/80 border border-gray-100 ${sidebarCollapsed ? 'justify-center' : ''}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <Avatar src={user.avatarUrl} alt={user.name} size="sm" />
            {!sidebarCollapsed && (
              <div className="flex flex-col truncate">
                <span className="text-xs font-bold text-charcoal-900 truncate">{user.name}</span>
                <span className="text-[10px] text-gray-400 truncate">{user.role}</span>
              </div>
            )}
          </div>
          {!sidebarCollapsed && (
            <button 
              aria-label="Log Out"
              onClick={logout}
              className="text-gray-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
