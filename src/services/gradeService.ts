import { supabase } from '../lib/supabase';
import { pctToLetterGrade, scoreToPercent } from '../utils/gradeUtils';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface DbGrade {
  id: string;
  userId: string;
  courseId: string;
  courseCode: string;    // joined from courses
  courseTitle: string;   // joined from courses
  assignmentTitle: string;
  score: number;
  maxScore: number;
  weight: number;        // weight_pct
  letterGrade: string;   // calculated client-side
  percent: number;       // calculated client-side
  createdAt: string;
}

export interface CreateGradeInput {
  courseId: string;
  assignmentTitle: string;
  score: number;
  maxScore: number;
  weight: number;
}

export interface UpdateGradeInput {
  courseId?: string;
  assignmentTitle?: string;
  score?: number;
  maxScore?: number;
  weight?: number;
}

// Map raw DB row + joined course data → frontend model
function mapRow(row: any): DbGrade {
  const pct = scoreToPercent(Number(row.score), Number(row.max_score));
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    courseCode: row.courses?.code ?? '',
    courseTitle: row.courses?.name ?? '',
    assignmentTitle: row.assignment_title,
    score: Number(row.score),
    maxScore: Number(row.max_score),
    weight: Number(row.weight_pct),
    letterGrade: pctToLetterGrade(pct),
    percent: pct,
    createdAt: row.created_at,
  };
}

// ─── Service Functions ─────────────────────────────────────────────────────────

export const gradeService = {
  /** Fetch all grades for the authenticated user (with course info joined) */
  async getGrades(): Promise<DbGrade[]> {
    const { data, error } = await supabase
      .from('grades')
      .select('*, courses(code, name)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRow);
  },

  /** Fetch grades for a specific course */
  async getGradesByCourse(courseId: string): Promise<DbGrade[]> {
    const { data, error } = await supabase
      .from('grades')
      .select('*, courses(code, name)')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRow);
  },

  /** Create a new grade entry */
  async createGrade(input: CreateGradeInput): Promise<DbGrade> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('grades')
      .insert({
        user_id: user.id,
        course_id: input.courseId,
        assignment_title: input.assignmentTitle.trim(),
        score: input.score,
        max_score: input.maxScore,
        weight_pct: input.weight,
      })
      .select('*, courses(code, name)')
      .single();

    if (error) throw new Error(error.message);
    return mapRow(data);
  },

  /** Update an existing grade entry */
  async updateGrade(id: string, input: UpdateGradeInput): Promise<DbGrade> {
    const updates: Record<string, any> = {};
    if (input.courseId !== undefined) updates.course_id = input.courseId;
    if (input.assignmentTitle !== undefined) updates.assignment_title = input.assignmentTitle.trim();
    if (input.score !== undefined) updates.score = input.score;
    if (input.maxScore !== undefined) updates.max_score = input.maxScore;
    if (input.weight !== undefined) updates.weight_pct = input.weight;

    const { data, error } = await supabase
      .from('grades')
      .update(updates)
      .eq('id', id)
      .select('*, courses(code, name)')
      .single();

    if (error) throw new Error(error.message);
    return mapRow(data);
  },

  /** Delete a grade entry */
  async deleteGrade(id: string): Promise<void> {
    const { error } = await supabase
      .from('grades')
      .delete()
      .eq('id', id);
    if (error) throw new Error(error.message);
  },
};
