import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { CheckCircle2, Circle, Calendar as CalendarIcon, Plus, Edit3, Trash2 } from 'lucide-react';

export const SubjectCalendarWidget: React.FC = () => {
  const { 
    tasks, 
    toggleTaskComplete, 
    selectedDate, 
    setSelectedDate, 
    setQuickAddModalOpen,
    courses,
    openTaskModal,
    setDeletingTaskTarget
  } = useApp();

  // Generate dynamic 7 days centered around today
  const today = new Date();
  const daysOfWeek = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 2 + i);
    return {
      dayNumber: d.getDate(),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: d,
    };
  });

  // Filter tasks matching selectedDate
  const filteredTasks = tasks.filter((item) => {
    if (item.dayNumber) {
      return item.dayNumber === selectedDate;
    }
    if (item.dueAt) {
      const taskDate = new Date(item.dueAt);
      return taskDate.getDate() === selectedDate;
    }
    return true;
  });

  const selectedDayInfo = daysOfWeek.find((d) => d.dayNumber === selectedDate) || daysOfWeek[2];

  return (
    <Card variant="white" className="flex flex-col justify-between h-full">
      
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-charcoal-900 tracking-tight">Current Deadlines</h3>
          <p className="text-xs text-gray-400">
            Tasks for {selectedDayInfo.dayName} {selectedDayInfo.dayNumber}th
          </p>
        </div>
        
        <button 
          onClick={() => setQuickAddModalOpen(true)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-charcoal-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors"
        >
          <Plus className="w-3 h-3" />
          Add Task
        </button>
      </div>

      {/* Mini 6-day Week Calendar Strip */}
      <div className="grid grid-cols-6 gap-2 p-1.5 rounded-2xl bg-gray-50 border border-gray-100 mb-6">
        {daysOfWeek.map((item) => {
          const isSelected = selectedDate === item.dayNumber;
          return (
            <button
              key={item.dayNumber}
              onClick={() => setSelectedDate(item.dayNumber)}
              className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-charcoal-900 text-white shadow-md scale-105'
                  : 'text-gray-600 hover:bg-white hover:text-charcoal-900'
              }`}
            >
              <span className="text-[11px] opacity-70 mb-0.5">{item.dayName}</span>
              <span className="text-sm font-black">{item.dayNumber}</span>
            </button>
          );
        })}
      </div>

      {/* Task Items List */}
      <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-[260px] pr-1">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed' || task.status === 'Done';
            const matchedCourse = courses.find((c) => c.id === task.courseId);

            return (
              <div
                key={task.id}
                className={`p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between group ${
                  isCompleted
                    ? 'bg-gray-50/60 border-gray-100 opacity-60'
                    : 'bg-white border-gray-100 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className={`mt-0.5 transition-colors hover:scale-110 ${
                      isCompleted ? 'text-emerald-500' : 'text-gray-300 hover:text-gray-400'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 fill-emerald-100 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 font-medium">{task.dueDate}</span>
                      <span className="text-[10px] text-gray-400 font-semibold">{task.dueTime}</span>
                    </div>
                    
                    <h4
                      className={`text-sm font-bold mt-0.5 transition-colors ${
                        isCompleted ? 'line-through text-gray-400' : 'text-charcoal-900'
                      }`}
                    >
                      {task.title}
                    </h4>

                    <span
                      className="text-xs font-semibold mt-1"
                      style={{ color: task.color }}
                    >
                      {matchedCourse ? `${matchedCourse.code} • ${task.subjectCategory}` : task.subjectCategory}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openTaskModal(task)} className="text-gray-300 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100 transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeletingTaskTarget(task)} className="text-gray-300 hover:text-rose-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-gray-400 border border-dashed border-gray-200 rounded-2xl">
            <p className="text-xs font-medium">No deadlines scheduled for this day.</p>
            <button
              onClick={() => setQuickAddModalOpen(true)}
              className="mt-2 text-xs font-bold text-yellow-600 hover:underline"
            >
              + Create task
            </button>
          </div>
        )}
      </div>

    </Card>
  );
};
