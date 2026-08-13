import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { LinearProgress } from '../ui/Progress';
import { BookOpen, GraduationCap, Plus } from 'lucide-react';

export const SubjectOverview: React.FC = () => {
  const { courses, setActiveNavTab } = useApp();

  return (
    <Card variant="white" className="flex flex-col justify-between h-full">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-charcoal-900 tracking-tight">Subject Overview</h3>
          <p className="text-xs text-gray-400">Course progress & active modules</p>
        </div>

        <button 
          onClick={() => setActiveNavTab('courses')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-charcoal-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors"
        >
          <GraduationCap className="w-3.5 h-3.5" />
          View All ({courses.length})
        </button>
      </div>

      {/* Courses List */}
      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-6 text-center rounded-2xl bg-gray-50 border border-dashed border-gray-200">
          <BookOpen className="w-6 h-6 text-gray-400 mb-2" />
          <span className="text-xs font-bold text-charcoal-900">No courses enrolled</span>
          <p className="text-[11px] text-gray-500 mt-0.5 mb-3">Add a course to track subject progress.</p>
          <button
            onClick={() => setActiveNavTab('courses')}
            className="inline-flex items-center gap-1 text-xs font-bold text-charcoal-900 bg-pastel-yellow px-3 py-1.5 rounded-xl border border-yellow-300 hover:scale-105 transition-transform"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Course
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 custom-scrollbar overflow-y-auto max-h-[300px]">
          {courses.map((course) => (
            <div
              key={course.id}
              className={`p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                course.bgPastel === 'lavender'
                  ? 'bg-pastel-lavenderLight border-purple-200/50'
                  : course.bgPastel === 'mint'
                  ? 'bg-pastel-mintLight border-emerald-200/50'
                  : course.bgPastel === 'pink'
                  ? 'bg-pastel-pinkLight border-pink-200/50'
                  : course.bgPastel === 'sky'
                  ? 'bg-pastel-skyLight border-sky-200/50'
                  : 'bg-pastel-yellowLight border-yellow-200/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-charcoal-700 bg-white/80 px-2 py-0.5 rounded-md border border-white/60">
                  {course.code}
                </span>
                <span className="text-xs font-black text-charcoal-900">{course.progress}%</span>
              </div>

              <h4 className="text-sm font-bold text-charcoal-900 mt-2 line-clamp-1">
                {course.title}
              </h4>

              {/* Linear Progress Bar */}
              <div className="mt-3">
                <LinearProgress
                  value={course.progress}
                  colorClass="bg-charcoal-900"
                  heightClass="h-1.5"
                />
              </div>

              {/* Sub-info */}
              <div className="flex items-center justify-between mt-3 text-[11px] font-semibold text-gray-600 pt-2 border-t border-black/5">
                <span>Grade Target {course.grade || 'A'}</span>
                <span>{course.progress === 100 ? 'Done' : 'Active'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

    </Card>
  );
};
