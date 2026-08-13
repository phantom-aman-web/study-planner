import React from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { BookOpen, ArrowRight, UserCheck } from 'lucide-react';

export const LandingHeader: React.FC = () => {
  const { setActiveView, openAuthModal, session, user, logout } = useApp();

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/80 border-b border-gray-100/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Left: Text Logo */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => setActiveView('landing')}
        >
          <div className="w-10 h-10 rounded-xl bg-charcoal-800 flex items-center justify-center text-white shadow-soft group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5 text-pastel-yellow" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold text-charcoal-900 tracking-tight flex items-center gap-1">
              StudyFlow
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block"></span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Micro-SaaS Planner</span>
          </div>
        </div>

        {/* Center: Horizontal Menu Links */}
        <nav className="hidden md:flex items-center gap-8">
          <a 
            href="#features" 
            className="text-sm font-medium text-gray-600 hover:text-charcoal-900 transition-colors"
          >
            Features
          </a>
          <a 
            href="#pricing" 
            className="text-sm font-medium text-gray-600 hover:text-charcoal-900 transition-colors"
          >
            Pricing
          </a>
          {session ? (
            <button 
              onClick={() => setActiveView('dashboard')}
              className="text-sm font-bold text-emerald-700 flex items-center gap-1"
            >
              <UserCheck className="w-4 h-4" />
              Go to Dashboard
            </button>
          ) : (
            <button 
              onClick={() => openAuthModal('login')}
              className="text-sm font-medium text-gray-600 hover:text-charcoal-900 transition-colors"
            >
              Log In
            </button>
          )}
        </nav>

        {/* Right: CTA Pill Buttons */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveView('dashboard')}
            className="hidden sm:inline-flex items-center text-xs font-semibold text-gray-600 hover:text-charcoal-900 px-3 py-2"
          >
            Demo Access
          </button>

          {session ? (
            <Button 
              variant="outline"
              size="md"
              onClick={logout}
              className="font-bold text-xs"
            >
              Log Out ({user.name.split(' ')[0]})
            </Button>
          ) : (
            <Button 
              variant="primary"
              size="md"
              onClick={() => openAuthModal('signup')}
              className="shadow-soft hover:shadow-pastel transition-all duration-300 font-bold"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>

      </div>
    </header>
  );
};
