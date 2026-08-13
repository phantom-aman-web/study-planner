import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MoreHorizontal, 
  Mic, 
  Activity, 
  Coffee, 
  Code, 
  Calculator, 
  BookOpen,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Edit3,
  Loader2,
  AlertTriangle,
  X
} from 'lucide-react';
import { TaskStatus, TaskItem, TaskType, SubjectCategory } from '../../types';

export const AssignmentTimeline: React.FC = () => {
  const { 
    tasks, 
    tasksLoading, 
    courses,
    updateTask, 
    deleteTask, 
    toggleTaskComplete, 
    setQuickAddModalOpen 
  } = useApp();

  const [activeMode, setActiveMode] = useState<'schedule' | 'tasks'>('schedule');

  // Edit & Delete Modal states
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [deletingTaskTarget, setDeletingTaskTarget] = useState<TaskItem | null>(null);

  // Edit Form Fields
  const [editTitle, setEditTitle] = useState('');
  const [editCourseId, setEditCourseId] = useState<string>('');
  const [editType, setEditType] = useState<TaskType>('assignment');
  const [editSubject, setEditSubject] = useState<SubjectCategory>('General');
  const [editStatus, setEditStatus] = useState<TaskStatus>('in_progress');
  const [editDueDate, setEditDueDate] = useState('');
  const [editDueTime, setEditDueTime] = useState('09:00');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Filter tasks for Schedule view (events) vs Tasks view (assignments & tasks)
  const scheduleItems = tasks.filter((t) => t.type === 'event' || t.dueAt !== null);
  const taskItems = tasks.filter((t) => t.type === 'assignment' || t.type === 'task');

  const getIcon = (iconType?: string) => {
    switch (iconType) {
      case 'microphone': return <Mic className="w-4 h-4 text-purple-700" />;
      case 'activity': return <Activity className="w-4 h-4 text-emerald-700" />;
      case 'coffee': return <Coffee className="w-4 h-4 text-rose-700" />;
      case 'code': return <Code className="w-4 h-4 text-blue-700" />;
      case 'calculator': return <Calculator className="w-4 h-4 text-amber-700" />;
      default: return <BookOpen className="w-4 h-4 text-charcoal-700" />;
    }
  };

  const getBadgeVariant = (status?: TaskStatus) => {
    switch (status) {
      case 'in_progress':
      case 'In Progress':
        return 'in-progress';
      case 'completed':
      case 'Done':
        return 'done';
      case 'on_hold':
      case 'On Hold':
        return 'on-hold';
      default:
        return 'gray';
    }
  };

  const formatStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'on_hold': return 'On Hold';
      case 'pending': return 'Pending';
      default: return status;
    }
  };

  const cycleStatus = async (task: TaskItem) => {
    const statuses: TaskStatus[] = ['in_progress', 'completed', 'on_hold', 'pending'];
    const currentIndex = statuses.indexOf(task.status as any);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    
    if (nextStatus === 'completed') {
      await toggleTaskComplete(task.id);
    } else {
      await updateTask(task.id, { status: nextStatus, completedAt: null });
    }
  };

  const openEditModal = (task: TaskItem) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditCourseId(task.courseId || '');
    setEditType(task.type);
    setEditSubject(task.subjectCategory);
    setEditStatus(task.status);
    
    if (task.dueAt) {
      const d = new Date(task.dueAt);
      setEditDueDate(d.toISOString().split('T')[0]);
      setEditDueTime(d.toTimeString().substring(0, 5));
    } else {
      setEditDueDate(new Date().toISOString().split('T')[0]);
      setEditDueTime('09:00');
    }
    setErrorMsg('');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const combinedDateTime = new Date(`${editDueDate}T${editDueTime}:00`);
      const dueAtIso = isNaN(combinedDateTime.getTime()) ? null : combinedDateTime.toISOString();

      await updateTask(editingTask.id, {
        title: editTitle.trim(),
        courseId: editCourseId || null,
        type: editType,
        subjectCategory: editSubject,
        dueAt: dueAtIso,
        status: editStatus,
      });

      setEditingTask(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTaskTarget) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      await deleteTask(deletingTaskTarget.id);
      setDeletingTaskTarget(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="white" className="flex flex-col justify-between h-full">
      
      {/* Header with Schedule / Tasks Toggle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-lg font-extrabold text-charcoal-900 tracking-tight">
            {activeMode === 'schedule' ? "Activities Schedule" : "Student Task Board"}
          </h3>
          <p className="text-xs text-gray-400">
            {activeMode === 'schedule' ? "Live lecture timeline & study sessions" : "Manage your active assignments and priorities"}
          </p>
        </div>

        {/* Functional Toggle Switch */}
        <div className="flex items-center gap-2">
          <div className="p-1 bg-gray-100 rounded-full flex items-center gap-1">
            <button
              onClick={() => setActiveMode('schedule')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                activeMode === 'schedule'
                  ? 'bg-white text-charcoal-900 shadow-xs'
                  : 'text-gray-500 hover:text-charcoal-900'
              }`}
            >
              Schedule ({scheduleItems.length})
            </button>
            <button
              onClick={() => setActiveMode('tasks')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                activeMode === 'tasks'
                  ? 'bg-white text-charcoal-900 shadow-xs'
                  : 'text-gray-500 hover:text-charcoal-900'
              }`}
            >
              Tasks ({taskItems.length})
            </button>
          </div>

          <button
            onClick={() => setQuickAddModalOpen(true)}
            className="text-xs font-bold text-charcoal-900 bg-pastel-yellow hover:bg-yellow-300 border border-yellow-300 px-3 py-1 rounded-full flex items-center gap-1 transition-all shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {tasksLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 rounded-2xl bg-gray-50 animate-pulse h-16" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center p-8 rounded-2xl bg-gray-50/80 border border-dashed border-gray-200 text-center">
          <CalendarIcon className="w-8 h-8 text-amber-500 mb-2" />
          <h4 className="text-sm font-extrabold text-charcoal-900">No tasks yet</h4>
          <p className="text-xs text-gray-500 max-w-xs mt-0.5 mb-3">
            Add your first assignment or study task to start planning your schedule.
          </p>
          <Button
            variant="pastel-yellow"
            size="sm"
            onClick={() => setQuickAddModalOpen(true)}
            className="font-bold text-charcoal-900"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Task
          </Button>
        </div>
      ) : (
        /* Content Rendering */
        <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-[320px] pr-1">
          {(activeMode === 'schedule' ? scheduleItems : taskItems).map((task) => {
            const isCompleted = task.status === 'completed' || task.status === 'Done';
            const matchedCourse = courses.find((c) => c.id === task.courseId);

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between group ${
                  isCompleted ? 'bg-gray-50/70 border-gray-100 opacity-60' : 'bg-white border-gray-100 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className="mt-0.5 text-emerald-500 hover:scale-110 transition-transform"
                    title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 fill-emerald-100 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300 hover:text-gray-400" />
                    )}
                  </button>

                  <div>
                    <h4 className={`text-sm font-bold ${isCompleted ? 'line-through text-gray-400' : 'text-charcoal-900'}`}>
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        {task.dueDate} • {task.dueTime}
                      </span>
                      <span className="text-xs font-semibold" style={{ color: task.color }}>
                        {matchedCourse ? `${matchedCourse.code} (${task.subjectCategory})` : task.subjectCategory}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Status Badge & Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => cycleStatus(task)}
                    title="Click to cycle status"
                    className="hover:scale-105 transition-transform"
                  >
                    <Badge variant={getBadgeVariant(task.status)}>
                      {formatStatusLabel(task.status)}
                    </Badge>
                  </button>

                  <button
                    onClick={() => openEditModal(task)}
                    className="text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100 transition-colors opacity-80 group-hover:opacity-100"
                    title="Edit Task"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setDeletingTaskTarget(task)}
                    className="text-gray-400 hover:text-rose-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors opacity-80 group-hover:opacity-100"
                    title="Delete Task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ------------------- EDIT TASK MODAL ------------------- */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
            <button
              onClick={() => setEditingTask(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-extrabold text-charcoal-900 mb-1">Edit Task</h3>
            <p className="text-xs text-gray-500 mb-4">Modify deadline, status, or course assignment.</p>
            
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Course</label>
                  <select
                    value={editCourseId}
                    onChange={(e) => setEditCourseId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-charcoal-900"
                  >
                    <option value="">-- None / General --</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>{c.code}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Type</label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-charcoal-900 font-semibold"
                  >
                    <option value="assignment">Assignment</option>
                    <option value="task">Task</option>
                    <option value="event">Event</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Due Time</label>
                  <input
                    type="time"
                    required
                    value={editDueTime}
                    onChange={(e) => setEditDueTime(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as TaskStatus)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-charcoal-900"
                >
                  <option value="in_progress">In Progress</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On Hold</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setEditingTask(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="pastel-yellow"
                  size="sm"
                  disabled={submitting}
                  className="font-bold text-charcoal-900"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                      Updating...
                    </>
                  ) : (
                    'Update Task'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------- DELETE TASK CONFIRMATION MODAL ------------------- */}
      {deletingTaskTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-extrabold text-charcoal-900">
              Delete "{deletingTaskTarget.title}"?
            </h3>
            
            <p className="text-xs text-gray-600 mt-2">
              Are you sure you want to permanently delete this task? It will be removed from your timeline.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={submitting}
                onClick={() => setDeletingTaskTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={submitting}
                onClick={handleDeleteConfirm}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Deleting...
                  </>
                ) : (
                  'Delete Task'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

    </Card>
  );
};
