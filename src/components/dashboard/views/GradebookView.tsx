import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import {
  GraduationCap, Award, TrendingUp, Plus, Loader2,
  Trash2, Edit3, X, AlertTriangle, Search
} from 'lucide-react';
import { pctToLetterGrade, scoreToPercent } from '../../../utils/gradeUtils';
import { CreateGradeInput, UpdateGradeInput } from '../../../services/gradeService';

export const GradebookView: React.FC = () => {
  const {
    courses,
    grades, gradesLoading,
    addGrade, editGrade, removeGrade,
    calculatedGpa,
    user,
  } = useApp();

  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Add modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addCourseId, setAddCourseId] = useState('');
  const [addTitle, setAddTitle] = useState('');
  const [addScore, setAddScore] = useState<number>(90);
  const [addMaxScore, setAddMaxScore] = useState<number>(100);
  const [addWeight, setAddWeight] = useState<number>(20);
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addError, setAddError] = useState('');

  // Edit modal
  const [editModalId, setEditModalId] = useState<string | null>(null);
  const [editCourseId, setEditCourseId] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editScore, setEditScore] = useState<number>(90);
  const [editMaxScore, setEditMaxScore] = useState<number>(100);
  const [editWeight, setEditWeight] = useState<number>(20);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const filteredGrades = grades.filter((g) => {
    const matchesCourse = selectedCourseFilter === 'all' || g.courseId === selectedCourseFilter;
    const matchesSearch = !searchQuery || 
      g.assignmentTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.courseCode?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  const avgScore =
    grades.length > 0
      ? Math.round(grades.reduce((acc, g) => acc + g.percent, 0) / grades.length)
      : null;

  // ── Add Grade ───────────────────────────────────────────────────────────────

  const openAddModal = () => {
    setAddCourseId(courses[0]?.id ?? '');
    setAddTitle('');
    setAddScore(90);
    setAddMaxScore(100);
    setAddWeight(20);
    setAddError('');
    setAddModalOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addTitle.trim()) { setAddError('Assessment title is required.'); return; }
    if (!addCourseId) { setAddError('Please select a course.'); return; }
    if (addScore > addMaxScore) { setAddError('Score cannot exceed max score.'); return; }

    setAddSubmitting(true);
    setAddError('');
    try {
      await addGrade({ courseId: addCourseId, assignmentTitle: addTitle.trim(), score: addScore, maxScore: addMaxScore, weight: addWeight });
      setAddModalOpen(false);
    } catch (err: any) {
      setAddError(err.message ?? 'Failed to save grade.');
    } finally {
      setAddSubmitting(false);
    }
  };

  // ── Edit Grade ──────────────────────────────────────────────────────────────

  const openEditModal = (id: string) => {
    const g = grades.find((x) => x.id === id);
    if (!g) return;
    setEditModalId(id);
    setEditCourseId(g.courseId);
    setEditTitle(g.assignmentTitle);
    setEditScore(g.score);
    setEditMaxScore(g.maxScore);
    setEditWeight(g.weight);
    setEditError('');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalId) return;
    if (!editTitle.trim()) { setEditError('Title is required.'); return; }
    if (editScore > editMaxScore) { setEditError('Score cannot exceed max score.'); return; }

    setEditSubmitting(true);
    setEditError('');
    try {
      await editGrade(editModalId, { courseId: editCourseId, assignmentTitle: editTitle.trim(), score: editScore, maxScore: editMaxScore, weight: editWeight });
      setEditModalId(null);
    } catch (err: any) {
      setEditError(err.message ?? 'Failed to update grade.');
    } finally {
      setEditSubmitting(false);
    }
  };

  // ── Delete Grade ────────────────────────────────────────────────────────────

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await removeGrade(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  const gpaDisplay = calculatedGpa !== null ? calculatedGpa.toFixed(2) : null;
  const targetGpaDisplay = user.targetGpa ? user.targetGpa.toFixed(2) : '—';

  return (
    <div className="space-y-6">

      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

        {/* Current GPA */}
        <Card variant="pastel-pink" className="p-6 flex items-center justify-between shadow-soft">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-pink-800">Calculated GPA</span>
            {gradesLoading ? (
              <Loader2 className="w-5 h-5 text-pink-600 animate-spin mt-2" />
            ) : gpaDisplay !== null ? (
              <>
                <div className="text-4xl font-black text-charcoal-900 mt-1">{gpaDisplay}</div>
                <span className="text-xs font-semibold text-gray-600">
                  Target: {targetGpaDisplay} · {calculatedGpa! >= (user.targetGpa ?? 3.8) 
                    ? `+${(calculatedGpa! - (user.targetGpa ?? 3.8)).toFixed(2)} above target` 
                    : `${(calculatedGpa! - (user.targetGpa ?? 3.8)).toFixed(2)} to target`}
                </span>
              </>
            ) : (
              <>
                <div className="text-2xl font-black text-gray-400 mt-1">No grades yet</div>
                <span className="text-xs font-semibold text-gray-500">Target: {targetGpaDisplay}</span>
              </>
            )}
            <p className="text-[10px] text-gray-400 mt-1">Weighted approx. — not official institutional GPA</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/80 border border-white shadow-2xs flex items-center justify-center text-pink-600">
            <GraduationCap className="w-7 h-7" />
          </div>
        </Card>

        {/* Average Score */}
        <Card variant="pastel-yellow" className="p-6 flex items-center justify-between shadow-soft">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-yellow-800">Average Score</span>
            {gradesLoading ? (
              <Loader2 className="w-5 h-5 text-yellow-600 animate-spin mt-2" />
            ) : avgScore !== null ? (
              <>
                <div className="text-4xl font-black text-charcoal-900 mt-1">{avgScore}%</div>
                <span className="text-xs font-semibold text-gray-600">{pctToLetterGrade(avgScore)} · Weighted coursework avg</span>
              </>
            ) : (
              <div className="text-2xl font-black text-gray-400 mt-1">No grades yet</div>
            )}
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/80 border border-white shadow-2xs flex items-center justify-center text-yellow-700">
            <Award className="w-7 h-7" />
          </div>
        </Card>

        {/* Graded Assessments Count */}
        <Card variant="pastel-lavender" className="p-6 flex items-center justify-between shadow-soft">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-800">Graded Work</span>
            {gradesLoading ? (
              <Loader2 className="w-5 h-5 text-purple-600 animate-spin mt-2" />
            ) : (
              <div className="text-4xl font-black text-charcoal-900 mt-1">{grades.length} Items</div>
            )}
            <span className="text-xs font-semibold text-gray-600">Quizzes, midterms & assignments</span>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/80 border border-white shadow-2xs flex items-center justify-center text-purple-600">
            <TrendingUp className="w-7 h-7" />
          </div>
        </Card>

      </div>

      {/* Gradebook Table */}
      <Card variant="white" className="p-6 shadow-soft">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-extrabold text-charcoal-900 tracking-tight">Course Gradebook</h3>
            <p className="text-xs font-medium text-gray-400">View scores and weighted grades per subject</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="bg-gray-100 text-xs font-bold text-charcoal-900 px-3 py-2 rounded-xl border border-transparent focus:bg-white focus:border-gray-300"
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
              ))}
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assessments..."
                className="bg-gray-100 text-xs font-semibold text-charcoal-900 pl-8 pr-7 py-2 rounded-xl border border-transparent focus:bg-white focus:border-gray-300 focus:outline-none transition-all w-40 sm:w-48"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-charcoal-900 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
            <Button variant="primary" size="sm" onClick={openAddModal} disabled={courses.length === 0} className="font-bold">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Score
            </Button>
          </div>
        </div>

        {gradesLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          </div>
        ) : grades.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-gray-200 rounded-2xl">
            <GraduationCap className="w-8 h-8 text-purple-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-gray-500">No grades yet</p>
            <p className="text-xs text-gray-400 mt-1 mb-3">Add your first assessment score to start tracking your GPA.</p>
            {courses.length > 0 && (
              <Button variant="pastel-yellow" size="sm" onClick={openAddModal} className="font-bold text-charcoal-900">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add First Score
              </Button>
            )}
            {courses.length === 0 && (
              <p className="text-xs text-amber-600 font-semibold">Create a course first to record grades.</p>
            )}
          </div>
        ) : filteredGrades.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-gray-200 rounded-2xl">
            <Search className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-gray-500">No assessments match "{searchQuery}"</p>
            <p className="text-xs text-gray-400 mt-1 mb-3">Try adjusting your search query or course filter.</p>
            <Button variant="ghost" size="sm" onClick={() => { setSearchQuery(''); setSelectedCourseFilter('all'); }} className="font-bold text-charcoal-900 bg-gray-100">
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Assessment</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Percentage</th>
                  <th className="py-3 px-4">Weight</th>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm font-semibold">
                {filteredGrades.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors group">
                    <td className="py-3.5 px-4 font-bold text-charcoal-900">
                      <span className="px-2 py-0.5 rounded bg-gray-100 text-xs font-mono text-charcoal-800">
                        {item.courseCode}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-charcoal-900">{item.assignmentTitle}</td>
                    <td className="py-3.5 px-4 text-gray-700">{item.score} / {item.maxScore}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full border ${
                        item.percent >= 90
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                          : item.percent >= 70
                          ? 'text-amber-700 bg-amber-50 border-amber-200'
                          : 'text-rose-700 bg-rose-50 border-rose-200'
                      }`}>
                        {item.percent}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-500">{item.weight}%</td>
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-charcoal-900 bg-pastel-yellowLight border border-yellow-200 px-2.5 py-1 rounded-lg">
                        {item.letterGrade}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button aria-label="Edit Grade" onClick={() => openEditModal(item.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-charcoal-900" title="Edit">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button aria-label="Delete Grade" onClick={() => setDeleteTarget(item.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-gray-500 hover:text-rose-600" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* ── ADD GRADE MODAL ── */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
            <button aria-label="Close" onClick={() => setAddModalOpen(false)} className="absolute top-5 right-5 text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-charcoal-900">
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-charcoal-900 mb-1">Record Assessment Score</h3>
            <p className="text-xs text-gray-500 mb-4">Add a graded item to your gradebook.</p>

            {addError && <div className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{addError}</div>}

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Course <span className="text-rose-500">*</span></label>
                <select value={addCourseId} onChange={(e) => setAddCourseId(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-charcoal-900">
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.code} – {c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Assessment Title <span className="text-rose-500">*</span></label>
                <input type="text" required value={addTitle} onChange={(e) => setAddTitle(e.target.value)} placeholder="e.g. Calculus Midterm 2" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Score</label>
                  <input type="number" min={0} value={addScore} onChange={(e) => setAddScore(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Max Score</label>
                  <input type="number" min={1} value={addMaxScore} onChange={(e) => setAddMaxScore(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Weight (%)</label>
                  <input type="number" min={0} max={100} value={addWeight} onChange={(e) => setAddWeight(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                </div>
              </div>
              {/* Live preview */}
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-center">
                <span className="text-xs text-gray-500">Preview: </span>
                <span className="text-sm font-bold text-charcoal-900">
                  {scoreToPercent(addScore, addMaxScore)}% → {pctToLetterGrade(scoreToPercent(addScore, addMaxScore))}
                </span>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" disabled={addSubmitting} onClick={() => setAddModalOpen(false)}>Cancel</Button>
                <Button type="submit" variant="pastel-yellow" size="sm" disabled={addSubmitting} className="font-bold text-charcoal-900">
                  {addSubmitting ? <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />Saving…</> : 'Save Score'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT GRADE MODAL ── */}
      {editModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg border border-gray-100 relative">
            <button aria-label="Close" onClick={() => setEditModalId(null)} className="absolute top-5 right-5 text-gray-400 hover:text-charcoal-900 p-1.5 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-charcoal-900">
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-charcoal-900 mb-1">Edit Assessment Score</h3>
            <p className="text-xs text-gray-500 mb-4">Update the assessment details.</p>
            {editError && <div className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{editError}</div>}
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Course</label>
                <select value={editCourseId} onChange={(e) => setEditCourseId(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-charcoal-900">
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.code} – {c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-800 mb-1">Assessment Title</label>
                <input type="text" required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Score</label>
                  <input type="number" min={0} value={editScore} onChange={(e) => setEditScore(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Max Score</label>
                  <input type="number" min={1} value={editMaxScore} onChange={(e) => setEditMaxScore(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 mb-1">Weight (%)</label>
                  <input type="number" min={0} max={100} value={editWeight} onChange={(e) => setEditWeight(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-center">
                <span className="text-xs text-gray-500">Preview: </span>
                <span className="text-sm font-bold text-charcoal-900">
                  {scoreToPercent(editScore, editMaxScore)}% → {pctToLetterGrade(scoreToPercent(editScore, editMaxScore))}
                </span>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" disabled={editSubmitting} onClick={() => setEditModalId(null)}>Cancel</Button>
                <Button type="submit" variant="pastel-yellow" size="sm" disabled={editSubmitting} className="font-bold text-charcoal-900">
                  {editSubmitting ? <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />Updating…</> : 'Update Score'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-soft-lg border border-gray-100">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-charcoal-900">Delete Grade Entry?</h3>
            <p className="text-xs text-gray-600 mt-2">This grade will be permanently removed and your GPA will be recalculated.</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" disabled={deleteSubmitting} onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button type="button" size="sm" disabled={deleteSubmitting} onClick={handleDeleteConfirm} className="bg-rose-600 hover:bg-rose-700 text-white font-bold">
                {deleteSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Delete Grade'}
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
