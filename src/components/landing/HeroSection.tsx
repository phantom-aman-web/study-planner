import React from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Play, Sparkles, CheckCircle, ArrowRight } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { setActiveView, openAuthModal, session } = useApp();

  return (
    <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32 bg-gradient-to-b from-gray-50 via-white to-gray-50">
      {/* Soft pastel background ambient glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-r from-pastel-yellowLight via-pastel-pinkLight to-pastel-lavenderLight rounded-full blur-3xl opacity-60 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Top Tag Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-100/80 border border-yellow-200 text-charcoal-800 text-xs font-semibold mb-6 shadow-sm animate-pulse-subtle">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>New: Supabase Auth & Multi-View Student Hub</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-charcoal-900 tracking-tight text-balance leading-[1.15] max-w-4xl mx-auto">
          Study smarter.{' '}
          <span className="relative inline-block text-charcoal-900">
            Know exactly what to do next.
            <span className="absolute bottom-2 left-0 w-full h-3 bg-pastel-yellow -z-10 rounded-full opacity-80" />
          </span>
        </h1>

        {/* Sub-headline */}
        <p className="mt-6 text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto font-normal text-balance leading-relaxed">
          Organize your subjects, assignments, exams, and daily study sessions in one simple authenticated dashboard inspired by clean glassmorphic aesthetics.
        </p>

        {/* Action CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          {session ? (
            <Button
              variant="pastel-yellow"
              size="lg"
              onClick={() => setActiveView('dashboard')}
              className="w-full sm:w-auto text-charcoal-900 font-bold border border-yellow-300 shadow-pastel hover:scale-105 transition-all"
            >
              <Play className="w-4 h-4 fill-charcoal-900 mr-1" />
              Go to Your Dashboard
            </Button>
          ) : (
            <Button
              variant="pastel-yellow"
              size="lg"
              onClick={() => openAuthModal('signup')}
              className="w-full sm:w-auto text-charcoal-900 font-bold border border-yellow-300 shadow-pastel hover:scale-105 transition-all"
            >
              <Play className="w-4 h-4 fill-charcoal-900 mr-1" />
              Create Free Account & Start
            </Button>
          )}

          <Button
            variant="outline"
            size="lg"
            onClick={() => setActiveView('dashboard')}
            className="w-full sm:w-auto text-gray-700 hover:text-charcoal-900 font-medium"
          >
            Explore Dashboard Demo
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Social Proof Badges */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-gray-500 font-medium">
          <div className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Secure Supabase Authentication</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Persistent Student Sessions</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Used by 25,000+ students</span>
          </div>
        </div>

        {/* Dashboard Stylized Graphic Placeholder / Live Interactive Preview */}
        <div className="mt-14 relative max-w-5xl mx-auto">
          <div 
            className="relative rounded-3xl border border-gray-200/80 bg-white/90 backdrop-blur-xl p-4 sm:p-6 shadow-soft-lg group cursor-pointer" 
            onClick={() => {
              if (session) setActiveView('dashboard');
              else openAuthModal('signup');
            }}
          >
            
            {/* Top Browser Header Bar */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />
                <span className="text-xs font-semibold text-gray-400 ml-2">StudyFlow Authenticated App Preview</span>
              </div>
              <div className="bg-gray-100 px-3 py-1 rounded-full text-xs text-gray-500 font-mono">
                studyflow.app/dashboard
              </div>
            </div>

            {/* Simulated Live Grid Preview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="p-5 rounded-2xl bg-pastel-yellowLight border border-yellow-200/60 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-yellow-800">Course Progress</span>
                  <div className="text-3xl font-extrabold text-charcoal-900 mt-1">75%</div>
                  <span className="text-xs text-gray-600">22 out of 64 tasks complete</span>
                </div>
                <div className="w-14 h-14 rounded-full bg-white/80 border-4 border-yellow-400 flex items-center justify-center font-bold text-xs text-charcoal-900 shadow-sm">
                  +12%
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-pastel-pinkLight border border-pink-200/60 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-pink-800">Attendance Rate</span>
                  <div className="text-3xl font-extrabold text-charcoal-900 mt-1">92%</div>
                  <span className="text-xs text-gray-600">GPA 3.8 average</span>
                </div>
                <div className="w-14 h-14 rounded-full bg-white/80 border-4 border-pink-400 flex items-center justify-center font-bold text-xs text-charcoal-900 shadow-sm">
                  Top 5%
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-pastel-lavenderLight border border-purple-200/60 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-800">Assignments</span>
                  <div className="text-3xl font-extrabold text-charcoal-900 mt-1">64%</div>
                  <span className="text-xs text-gray-600">3 overdue, 8 due this week</span>
                </div>
                <div className="w-14 h-14 rounded-full bg-white/80 border-4 border-purple-400 flex items-center justify-center font-bold text-xs text-charcoal-900 shadow-sm">
                  Active
                </div>
              </div>
            </div>

            {/* Click overlay banner */}
            <div className="mt-4 p-4 rounded-xl bg-charcoal-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3 text-sm">
                <span className="p-2 rounded-lg bg-yellow-400 text-charcoal-900 font-bold">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span>Click to sign in or explore the StudyFlow Dashboard!</span>
              </div>
              <Button variant="pastel-yellow" size="sm" className="font-bold text-charcoal-900">
                {session ? 'Go to Dashboard' : 'Sign In / Register'}
              </Button>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
