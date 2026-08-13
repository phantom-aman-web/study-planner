import React from 'react';
import { Card } from '../ui/Card';
import { Calendar, Clock, BarChart3, BookOpen, ShieldCheck, Zap } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: <Calendar className="w-6 h-6 text-yellow-700" />,
      bg: 'pastel-yellow',
      title: 'Smart Course Calendar',
      description: 'See all assignment due dates, exams, and project milestones in a mini 7-day week view with color-coded subject tags.',
    },
    {
      icon: <Clock className="w-6 h-6 text-pink-700" />,
      bg: 'pastel-pink',
      title: 'Pomodoro Focus Timer',
      description: 'Integrated Pomodoro timer with progress rings, session counts, and work/break intervals to supercharge your study sessions.',
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-purple-700" />,
      bg: 'pastel-lavender',
      title: 'GPA & Progress Analytics',
      description: 'Track overall average completion rates, target GPAs, and subject performance metrics with soft pastel visual cards.',
    },
    {
      icon: <BookOpen className="w-6 h-6 text-emerald-700" />,
      bg: 'pastel-mint',
      title: 'Subject Hub',
      description: 'Keep Mathematics, English, Computer Science, and Science syllabus, readings, and assignment status organized in one place.',
    },
    {
      icon: <Zap className="w-6 h-6 text-sky-700" />,
      bg: 'pastel-sky',
      title: 'Daily Activities Timeline',
      description: 'Structured vertical schedule with live status badges (In Progress, Done, On Hold) so you never miss a lecture or study group.',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-slate-700" />,
      bg: 'white',
      title: 'Minimalist & Fast',
      description: 'Clean glassmorphic interface built with React, Vite, and Tailwind CSS. Lightweight, fast, and responsive on all devices.',
    },
  ];

  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-yellow-600 bg-yellow-100 inline-block px-3 py-1 rounded-full mb-3">
            Designed for Academic Success
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold text-charcoal-900 tracking-tight">
            Everything you need to master your semester
          </p>
          <p className="mt-4 text-base text-gray-500">
            StudyFlow removes friction from student life by giving you instant clarity on your workload.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <Card key={idx} variant={feature.bg as any} className="hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 rounded-2xl bg-white/80 border border-white flex items-center justify-center shadow-sm mb-5">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-charcoal-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
