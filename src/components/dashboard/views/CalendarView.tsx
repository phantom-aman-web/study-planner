import React, { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { Calendar as CalendarIcon, Clock, Plus, CheckCircle2, BookOpen, Loader2, Edit3, Trash2, Search } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const { 
    selectedDate, 
    setSelectedDate, 
    tasks, 
    tasksLoading, 
    toggleTaskComplete, 
    setQuickAddModalOpen, 
    courses,
    openTaskModal,
    setDeletingTaskTarget 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');

  // Generate a 14-day window (7 before + 6 after today)
  const calendarDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - 4 + i); // -4 to +9
      return {
        dayNumber: d.getDate(),
        dayName: d.toLocaleDateString('en-US', { weekday: 'long' }),
        dayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
        isoDate: d.toISOString().split('T')[0],
        isToday: d.toDateString() === today.toDateString(),
        dateObj: d,
      };
    });
  }, []);

  const currentDayInfo = calendarDays.find((d) => d.dayNumber === selectedDate) ?? calendarDays[4];

  // Filter tasks for the selected calendar day
  const dayTasks = tasks.filter((t) => {
    if (!t.dueAt) return false;
    const taskDate = new Date(t.dueAt);
    const isOnDay = taskDate.getDate() === selectedDate && taskDate.toDateString() === currentDayInfo.dateObj.toDateString();
    
    if (!isOnDay) return false;
    if (searchQuery) {
      return t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
             (t.subjectCategory || '').toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const dayEvents = dayTasks.filter((t) => t.type === 'event');
  const dayAssignments = dayTasks.filter((t) => t.type === 'assignment' || t.type === 'task');

  const getBadgeVariant = (status: string) => {
    if (status === 'completed' || status === 'Done') return 'done';
    if (status === 'on_hold' || status === 'On Hold') return 'on-hold';
    return 'in-progress';
  };

  const formatStatusLabel = (status: string) => {
    if (status === 'in_progress') return 'In Progress';
    if (status === 'completed') return 'Completed';
    if (status === 'on_hold') return 'On Hold';
    if (status === 'pending') return 'Pending';
    return status;
  };

  return (
    <div className="space-y-6">

      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-gray-100 shadow-soft">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-pastel-lavenderLight border border-purple-200">
              <CalendarIcon className="w-5 h-5 text-purple-700" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-charcoal-900 tracking-tight">Academic Calendar Agenda</h2>
              <p className="text-xs font-semibold text-gray-400">{currentDayInfo.fullDate}</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => setQuickAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-charcoal-800 text-white font-bold text-xs shadow-soft hover:bg-charcoal-900 transition-all"
        >
          <Plus className="w-4 h-4 text-yellow-300" />
          Add Task / Event
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search day tasks & events..."
          className="w-full bg-white border border-gray-100 rounded-2xl pl-10 pr-9 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all shadow-soft"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-charcoal-900 text-xs font-bold"
          >
            ✕
          </button>
        )}
      </div>

      {/* Day Picker — 14-day strip */}
      <div className="grid grid-cols-7 gap-2 overflow-x-auto">
        {calendarDays.map((day) => {
          const isSelected = selectedDate === day.dayNumber && day.isoDate === currentDayInfo.isoDate;
          const hasTasks = tasks.some((t) => {
            if (!t.dueAt) return false;
            const td = new Date(t.dueAt);
            return td.toDateString() === day.dateObj.toDateString();
          });
          return (
            <button
              key={day.isoDate}
              onClick={() => {
                setSelectedDate(day.dayNumber);
              }}
              className={`p-3 rounded-2xl border transition-all text-center flex flex-col items-center justify-center relative ${
                isSelected
                  ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-md scale-105 font-bold'
                  : day.isToday
                  ? 'bg-yellow-50 text-charcoal-900 border-yellow-300 font-bold'
                  : 'bg-white text-charcoal-900 border-gray-100 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-[10px] opacity-70 uppercase tracking-wider">{day.dayShort}</span>
              <span className="text-xl font-black mt-0.5">{day.dayNumber}</span>
              <span className="text-[9px] mt-0.5 opacity-60">{day.monthShort}</span>
              {hasTasks && !isSelected && (
                <span className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-amber-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Day Details */}
      {tasksLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left: Events */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-base font-bold text-charcoal-900 tracking-tight">
              Events for {currentDayInfo.dayName}
              <span className="ml-2 text-xs font-semibold text-gray-400">({dayEvents.length})</span>
            </h3>

            {dayEvents.length > 0 ? dayEvents.map((evt) => {
              const isCompleted = evt.status === 'completed';
              const matchedCourse = courses.find((c) => c.id === evt.courseId);
              return (
                <Card key={evt.id} variant="white" className="p-4 flex items-center justify-between border-gray-100 hover:shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gray-50 border border-gray-200/60 flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-purple-700" />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isCompleted ? 'line-through text-gray-400' : 'text-charcoal-900'}`}>{evt.title}</h4>
                      <span className="text-xs font-semibold text-gray-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {evt.dueTime}
                        {matchedCourse && <> · {matchedCourse.code}</>}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getBadgeVariant(evt.status)}>
                      {formatStatusLabel(evt.status)}
                    </Badge>
                    <button
                      onClick={() => toggleTaskComplete(evt.id)}
                      className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                      title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
                    >
                      <CheckCircle2 className={`w-4 h-4 ${isCompleted ? 'text-emerald-500' : 'text-gray-300'}`} />
                    </button>
                    <button
                      onClick={() => openTaskModal(evt)}
                      className="text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingTaskTarget(evt)}
                      className="text-gray-400 hover:text-rose-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Card>
              );
            }) : (
              <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400 text-xs font-medium">
                No events scheduled for {currentDayInfo.dayName}.
                <br />
                <button onClick={() => setQuickAddModalOpen(true)} className="mt-2 text-xs font-bold text-purple-600 hover:underline">+ Add an event</button>
              </div>
            )}
          </div>

          {/* Right: Assignments Due */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-base font-bold text-charcoal-900 tracking-tight">
              Assignments Due
              <span className="ml-2 text-xs font-semibold text-gray-400">({dayAssignments.length})</span>
            </h3>

            {dayAssignments.length > 0 ? dayAssignments.map((task) => {
              const isCompleted = task.status === 'completed';
              const matchedCourse = courses.find((c) => c.id === task.courseId);
              return (
                <Card key={task.id} variant="pastel-yellow" className="p-4 flex items-center justify-between">
                  <div>
                    {matchedCourse && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-yellow-900 bg-white/70 px-2 py-0.5 rounded">
                        {matchedCourse.code}
                      </span>
                    )}
                    <h4 className={`text-sm font-bold text-charcoal-900 mt-1 ${isCompleted ? 'line-through opacity-60' : ''}`}>
                      {task.title}
                    </h4>
                    <span className="text-xs font-semibold text-gray-600 mt-0.5 block">{task.dueDate} · {task.dueTime}</span>
                  </div>
                  <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
                    className="hover:scale-110 transition-transform p-1.5"
                  >
                    <CheckCircle2 className={`w-5 h-5 ${isCompleted ? 'text-emerald-600 fill-emerald-100' : 'text-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => openTaskModal(task)}
                    className="text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100 transition-colors ml-1"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeletingTaskTarget(task)}
                    className="text-gray-400 hover:text-rose-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors ml-1"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  </div>
                </Card>
              );
            }) : (
              <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400 text-xs font-medium">
                No assignments due on this date.
                <br />
                <button onClick={() => setQuickAddModalOpen(true)} className="mt-2 text-xs font-bold text-amber-600 hover:underline">+ Add assignment</button>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
