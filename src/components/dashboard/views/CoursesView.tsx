import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { LinearProgress } from '../../ui/Progress';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit3, 
  GraduationCap, 
  CheckCircle2, 
  User, 
  Layers, 
  Loader2, 
  AlertTriangle,
  AlertCircle,
  X,
  Search
} from 'lucide-react';
import { CourseSummary } from '../../../types';

export const CoursesView: React.FC = () => {
  const { courses, coursesLoading, addCourse, updateCourse, removeCourse } = useApp();

  // Modals & Action States
  const [searchQuery, setSearchQuery] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editCourse, setEditCourse] = useState<CourseSummary | null>(null);
  const [deleteCourseTarget, setDeleteCourseTarget] = useState<CourseSummary | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [grade, setGrade] = useState('A');
  const [bgPastel, setBgPastel] = useState<'yellow' | 'pink' | 'lavender' | 'mint' | 'sky'>('yellow');
  const [progress, setProgress] = useState(0);

  // Operation Loading & Error states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const openAddModal = () => {
    setTitle('');
    setCode('');
    setInstructor('');
    setGrade('A');
    setBgPastel('yellow');
    setErrorMsg('');
    setAddModalOpen(true);
  };

  const openEditModal = (course: CourseSummary) => {
    setEditCourse(course);
    setTitle(course.title);
    setCode(course.code);
    setInstructor(course.instructor || '');
    setGrade(course.grade || 'A');
    setBgPastel(course.bgPastel || 'yellow');
    setProgress(course.progress ?? 0);
    setErrorMsg('');
  };

  // 1. Create Course Handler
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) {
      setErrorMsg('Course Name and Course Code are required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await addCourse({
        title: title.trim(),
        code: code.trim().toUpperCase(),
        instructor: instructor.trim(),
        grade: grade,
        bgPastel: bgPastel,
        progress: 0,
      });

      setAddModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create course. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Edit Course Handler
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCourse || !title.trim() || !code.trim()) {
      setErrorMsg('Course Name and Course Code are required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await updateCourse(editCourse.id, {
        title: title.trim(),
        code: code.trim().toUpperCase(),
        instructor: instructor.trim(),
        grade: grade,
        bgPastel: bgPastel,
        progress: Number(progress),
      });

      setEditCourse(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update course.');
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Delete Course Handler
  const handleDeleteConfirm = async () => {
    if (!deleteCourseTarget) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      await removeCourse(deleteCourseTarget.id);
      setDeleteCourseTarget(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete course.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-pastel-yellowLight via-pastel-lavenderLight to-pastel-mintLight border border-yellow-200/60 shadow-soft">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 text-charcoal-900 text-xs font-bold mb-2 shadow-2xs">
            <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
            <span>Academic Semester Overview</span>
          </div>
          <h2 className="text-2xl font-extrabold text-charcoal-900 tracking-tight">
            Active Courses ({courses.length})
          </h2>
          <p className="text-xs font-medium text-gray-600 mt-1">
            Manage your enrolled subjects, course progress, and academic target grades.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={openAddModal}
          className="shadow-soft hover:shadow-pastel font-bold"
        >
          <Plus className="w-4 h-4 text-yellow-300 mr-1" />
          Enroll New Course
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by course name, code, or instructor..."
          className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:bg-white transition-all"
        />
      </div>

      {/* Loading Skeletons */}
      {coursesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm animate-pulse space-y-4">
              <div className="h-6 bg-gray-200 rounded-lg w-1/3" />
              <div className="h-8 bg-gray-200 rounded-xl w-3/4" />
              <div className="h-4 bg-gray-150 rounded-md w-1/2" />
              <div className="h-3 bg-gray-200 rounded-full w-full mt-4" />
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center p-12 rounded-3xl bg-white border border-dashed border-gray-200 text-center shadow-soft animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-pastel-yellowLight flex items-center justify-center text-charcoal-900 mb-4 shadow-sm border border-yellow-200">
            <BookOpen className="w-8 h-8 text-amber-600" />
          </div>
          <h3 className="text-xl font-extrabold text-charcoal-900 tracking-tight">No courses enrolled yet</h3>
          <p className="text-sm font-medium text-gray-500 max-w-sm mt-1 mb-6">
            Add your first course to start organizing your semester subjects, target grades, and study goals.
          </p>
          <Button
            variant="pastel-yellow"
            size="md"
            onClick={openAddModal}
            className="font-bold text-charcoal-900 border border-yellow-300 shadow-pastel hover:scale-105 transition-all"
          >
            <Plus className="w-4 h-4 mr-1 text-charcoal-900" />
            Add Your First Course
          </Button>
        </div>
      ) : courses.filter(c =>
          !searchQuery ||
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.instructor || '').toLowerCase().includes(searchQuery.toLowerCase())
        ).length === 0 ? (
        /* No Search Matches */
        <div className="flex flex-col items-center justify-center p-12 rounded-3xl bg-white border border-dashed border-gray-200 text-center shadow-soft animate-fadeIn">
          <Search className="w-8 h-8 text-gray-400 mb-2" />
          <h4 className="text-sm font-extrabold text-charcoal-900">No courses match "{searchQuery}"</h4>
          <p className="text-xs text-gray-500 max-w-xs mt-1 mb-4">
            Try a different search term or clear the filter to view all enrolled courses.
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchQuery('')}
            className="font-bold text-charcoal-900 bg-gray-100 hover:bg-gray-200"
          >
            Clear Search
          </Button>
        </div>
      ) : (
        /* Courses Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.filter(c =>
            !searchQuery ||
            c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.instructor || '').toLowerCase().includes(searchQuery.toLowerCase())
          ).map((course) => (
            <Card
              key={course.id}
              variant={
                course.bgPastel === 'yellow'
                  ? 'pastel-yellow'
                  : course.bgPastel === 'pink'
                  ? 'pastel-pink'
                  : course.bgPastel === 'lavender'
                  ? 'pastel-lavender'
                  : course.bgPastel === 'mint'
                  ? 'pastel-mint'
                  : 'pastel-sky'
              }
              className="flex flex-col justify-between p-6 shadow-soft hover:-translate-y-1 transition-transform group relative"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-charcoal-900 bg-white/80 px-2.5 py-1 rounded-lg border border-white/60 shadow-2xs">
                    {course.code}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-full">
                      Target {course.grade || 'A'}
                    </span>
                    
                    {/* Edit Course Button */}
                    <button
                      onClick={() => openEditModal(course)}
                      className="text-gray-500 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-white/60 transition-colors opacity-80 group-hover:opacity-100"
                      title="Edit Course"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete Course Button */}
                    <button
                      onClick={() => setDeleteCourseTarget(course)}
                      className="text-gray-400 hover:text-rose-600 p-1.5 rounded-full hover:bg-white/60 transition-colors opacity-80 group-hover:opacity-100"
                      title="Delete Course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Title & Instructor */}
                <h3 className="text-xl font-bold text-charcoal-900 mt-3">{course.title}</h3>
                <p className="text-xs font-semibold text-gray-600 flex items-center gap-1 mt-1">
                  <User className="w-3.5 h-3.5 text-gray-500" />
                  {course.instructor || 'Faculty Lead'}
                </p>
              </div>

              {/* Progress Section */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-bold text-charcoal-900 mb-2">
                  <span>Course Progress</span>
                  <span>{course.progress}%</span>
                </div>
                
                <LinearProgress
                  value={course.progress}
                  colorClass="bg-charcoal-900"
                  heightClass="h-2.5"
                />

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-black/5 text-xs font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-charcoal-800" />
                    <span>Academic Progress Bar</span>
                  </div>
                  <span className="text-[11px] font-bold text-charcoal-900 bg-white/70 px-2 py-0.5 rounded-md">
                    {course.progress === 100 ? 'Completed' : 'Active'}
                  </span>
                </div>
              </div>

            </Card>
          ))}
        </div>
      )}

      {/* ------------------- ADD COURSE MODAL ------------------- */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
            <button
              onClick={() => setAddModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-extrabold text-charcoal-900 mb-1">Enroll New Course</h3>
            <p className="text-xs text-gray-500 mb-4">Add a new subject to your academic semester schedule.</p>
            
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">
                  Course Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Advanced Mathematics"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">
                  Course Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. MATH-301"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm font-mono text-charcoal-900 uppercase focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Instructor</label>
                <input
                  type="text"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  placeholder="e.g. Dr. Sarah Jenkins"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Target Grade</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-charcoal-900 font-bold"
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Pastel Card Theme</label>
                  <select
                    value={bgPastel}
                    onChange={(e) => setBgPastel(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-charcoal-900 font-semibold"
                  >
                    <option value="yellow">Soft Yellow</option>
                    <option value="pink">Blush Pink</option>
                    <option value="lavender">Lavender</option>
                    <option value="mint">Soft Mint</option>
                    <option value="sky">Sky Blue</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setAddModalOpen(false)}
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
                      Saving...
                    </>
                  ) : (
                    'Save Course'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------- EDIT COURSE MODAL ------------------- */}
      {editCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
            <button
              onClick={() => setEditCourse(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-extrabold text-charcoal-900 mb-1">Edit Course</h3>
            <p className="text-xs text-gray-500 mb-4">Modify details or update progress for {editCourse.code}.</p>
            
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Course Name</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm font-mono text-charcoal-900 uppercase focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Instructor</label>
                <input
                  type="text"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Target Grade</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-charcoal-900 font-bold"
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Card Theme</label>
                  <select
                    value={bgPastel}
                    onChange={(e) => setBgPastel(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-charcoal-900 font-semibold"
                  >
                    <option value="yellow">Soft Yellow</option>
                    <option value="pink">Blush Pink</option>
                    <option value="lavender">Lavender</option>
                    <option value="mint">Soft Mint</option>
                    <option value="sky">Sky Blue</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-charcoal-800 mb-1">
                  <span>Course Progress</span>
                  <span>{progress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="w-full accent-charcoal-900 cursor-pointer"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setEditCourse(null)}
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
                    'Update Course'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------- DELETE CONFIRMATION DIALOG ------------------- */}
      {deleteCourseTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-extrabold text-charcoal-900">
              Delete "{deleteCourseTarget.title}"?
            </h3>
            
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              Are you sure you want to permanently delete course <strong className="text-charcoal-900">{deleteCourseTarget.code}</strong>?
            </p>

            <div className="my-3 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 font-semibold space-y-1">
              <p>⚠️ <strong>Warning:</strong> Deleting a course will permanently delete all associated grades from your Gradebook and unlink associated tasks.</p>
            </div>

            {errorMsg && (
              <div className="mb-3 p-2.5 rounded-xl bg-rose-100 text-rose-800 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={submitting}
                onClick={() => setDeleteCourseTarget(null)}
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
                  'Delete Course'
                )}
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
