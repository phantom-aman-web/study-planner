import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { X, Plus, AlertCircle, Loader2, BookOpen, Info } from 'lucide-react';
import { SubjectCategory, TaskStatus, TaskType } from '../../types';

export const QuickAddModal: React.FC = () => {
  const { quickAddModalOpen, setQuickAddModalOpen, addTask, updateTask, courses, editingTask } = useApp();

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState<string>('');
  const [type, setType] = useState<TaskType>('assignment');
  const [subjectCategory, setSubjectCategory] = useState<SubjectCategory>('General');
  const [dueDate, setDueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dueTime, setDueTime] = useState<string>('09:00');
  const [status, setStatus] = useState<TaskStatus>('in_progress');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (quickAddModalOpen) {
      if (editingTask) {
        setTitle(editingTask.title);
        setCourseId(editingTask.courseId || '');
        setType(editingTask.type);
        setSubjectCategory(editingTask.subjectCategory as SubjectCategory);
        
        const d = new Date(editingTask.dueAt || new Date());
        setDueDate(isNaN(d.getTime()) ? new Date().toISOString().split('T')[0] : d.toISOString().split('T')[0]);
        setDueTime(isNaN(d.getTime()) ? '09:00' : d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }));
        setStatus(editingTask.status as TaskStatus);
      } else {
        setTitle('');
        setCourseId('');
        setType('assignment');
        setSubjectCategory('General');
        setDueDate(new Date().toISOString().split('T')[0]);
        setDueTime('09:00');
        setStatus('in_progress');
      }
      setErrorMsg('');
    }
  }, [quickAddModalOpen, editingTask]);

  if (!quickAddModalOpen) return null;

  const handleCourseChange = (selectedId: string) => {
    setCourseId(selectedId);
    if (selectedId) {
      const selectedCourse = courses.find((c) => c.id === selectedId);
      if (selectedCourse) {
        // Map course title to subject category if matched
        if (selectedCourse.title.toLowerCase().includes('math')) setSubjectCategory('Mathematics');
        else if (selectedCourse.title.toLowerCase().includes('cs') || selectedCourse.title.toLowerCase().includes('computer')) setSubjectCategory('Computer Science');
        else if (selectedCourse.title.toLowerCase().includes('phys')) setSubjectCategory('Physics');
        else if (selectedCourse.title.toLowerCase().includes('eng')) setSubjectCategory('English');
        else if (selectedCourse.title.toLowerCase().includes('art') || selectedCourse.title.toLowerCase().includes('design')) setSubjectCategory('Art & Design');
        else if (selectedCourse.title.toLowerCase().includes('chem')) setSubjectCategory('Chemistry');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Task title is required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      // Assemble TIMESTAMPTZ ISO string from Date and Time
      const combinedDateTime = new Date(`${dueDate}T${dueTime}:00`);
      const dueAtIso = isNaN(combinedDateTime.getTime()) ? new Date().toISOString() : combinedDateTime.toISOString();

      if (editingTask) {
        await updateTask(editingTask.id, {
          title: title.trim(),
          courseId: courseId || null,
          type,
          subjectCategory,
          dueAt: dueAtIso,
          status,
          iconType: type === 'event' ? 'activity' : 'book',
        });
      } else {
        await addTask({
          title: title.trim(),
          courseId: courseId || null,
          type,
          subjectCategory,
          dueAt: dueAtIso,
          status,
          iconType: type === 'event' ? 'activity' : 'book',
        });
      }

      // Reset & Close
      setQuickAddModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || `Failed to ${editingTask ? 'update' : 'create'} task. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setErrorMsg('');
    setQuickAddModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
        
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-pastel-yellowLight border border-yellow-200 flex items-center justify-center text-charcoal-900 shadow-2xs">
            <Plus className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-charcoal-900 tracking-tight">{editingTask ? 'Edit Item' : 'Quick Add'}</h3>
            <p className="text-xs text-gray-400">{editingTask ? 'Update task details' : 'Create a task, assignment, or schedule event'}</p>
          </div>
        </div>

        {/* Course helper message if 0 courses exist */}
        {courses.length === 0 && (
          <div className="mb-4 p-3 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-semibold flex items-start gap-2.5">
            <Info className="w-4 h-4 flex-shrink-0 text-amber-600 mt-0.5" />
            <span>Create a course first to assign this task to a specific course, or create it under General.</span>
          </div>
        )}

        {/* Validation Error Banner */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Type Switcher (Assignment, Task, Event) */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-gray-100 rounded-full mb-5">
          <button
            type="button"
            onClick={() => setType('assignment')}
            className={`py-1.5 rounded-full text-xs font-bold transition-all ${
              type === 'assignment' ? 'bg-white text-charcoal-900 shadow-2xs' : 'text-gray-500 hover:text-charcoal-900'
            }`}
          >
            Assignment
          </button>
          <button
            type="button"
            onClick={() => setType('task')}
            className={`py-1.5 rounded-full text-xs font-bold transition-all ${
              type === 'task' ? 'bg-white text-charcoal-900 shadow-2xs' : 'text-gray-500 hover:text-charcoal-900'
            }`}
          >
            Task
          </button>
          <button
            type="button"
            onClick={() => setType('event')}
            className={`py-1.5 rounded-full text-xs font-bold transition-all ${
              type === 'event' ? 'bg-white text-charcoal-900 shadow-2xs' : 'text-gray-500 hover:text-charcoal-900'
            }`}
          >
            Event
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-charcoal-800 mb-1">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'assignment'
                  ? 'e.g. Organic Chemistry Quiz'
                  : type === 'event'
                  ? 'e.g. Physics Group Study Session'
                  : 'e.g. Prepare Problem Set 4'
              }
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:bg-white"
            />
          </div>

          {/* Course Dropdown */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Course (Optional)</label>
              <select
                value={courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              >
                <option value="">-- None / General --</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} - {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Subject Category</label>
              <select
                value={subjectCategory}
                onChange={(e) => setSubjectCategory(e.target.value as SubjectCategory)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              >
                <option value="General">General</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Computer Science">Computer Science</option>
                <option value="English">English</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Art & Design">Art & Design</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal-800 mb-1">Due Time</label>
              <input
                type="time"
                required
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-800 mb-1">Initial Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-charcoal-900"
            >
              <option value="in_progress">In Progress</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="on_hold">On Hold</option>
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-gray-100">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={submitting}
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="pastel-yellow"
              size="sm"
              disabled={submitting}
              className="font-bold text-charcoal-900 border border-yellow-300 shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  {editingTask ? 'Saving...' : 'Creating...'}
                </>
              ) : (
                editingTask ? 'Save Changes' : 'Create Item'
              )}
            </Button>
          </div>
        </form>

      </div>
    </div>
  );
};
