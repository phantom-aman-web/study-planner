import { supabase } from '../lib/supabase';
import { CourseSummary, CreateCourseInput, UpdateCourseInput } from '../types';

// Helper mapper from Postgres DB snake_case row to frontend camelCase model
export function mapDbCourseToFrontend(row: any): CourseSummary {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.name,
    code: row.code,
    instructor: row.instructor || '',
    progress: row.progress ?? 0,
    tasksCompleted: 0, // Placeholder until Tasks table integration
    totalTasks: 0,
    examsCount: 0,
    bgPastel: (row.bg_pastel as any) || 'yellow',
    grade: row.target_grade || 'A',
    colorHex: row.color_hex || '#FEF08A',
  };
}

export const courseService = {
  // 1. Get courses for current authenticated user
  async getCourses(): Promise<CourseSummary[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching courses:', error.message);
      throw new Error(error.message);
    }

    return (data || []).map(mapDbCourseToFrontend);
  },

  // 2. Create a new course for authenticated user
  async createCourse(input: CreateCourseInput): Promise<CourseSummary> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('Authentication required to create a course.');
    }

    const newRow = {
      user_id: user.id,
      name: input.title.trim(),
      code: input.code.trim().toUpperCase(),
      instructor: input.instructor?.trim() || null,
      target_grade: input.grade || 'A',
      bg_pastel: input.bgPastel || 'yellow',
      progress: input.progress ?? 0,
    };

    const { data, error } = await supabase
      .from('courses')
      .insert(newRow)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`Course code "${input.code.trim().toUpperCase()}" already exists in your account.`);
      }
      throw new Error(error.message || 'Failed to create course.');
    }

    return mapDbCourseToFrontend(data);
  },

  // 3. Update an existing course
  async updateCourse(id: string, input: UpdateCourseInput): Promise<CourseSummary> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('Authentication required to update course.');
    }

    const updates: Record<string, any> = {};
    if (input.title !== undefined) updates.name = input.title.trim();
    if (input.code !== undefined) updates.code = input.code.trim().toUpperCase();
    if (input.instructor !== undefined) updates.instructor = input.instructor.trim();
    if (input.grade !== undefined) updates.target_grade = input.grade;
    if (input.bgPastel !== undefined) updates.bg_pastel = input.bgPastel;
    if (input.progress !== undefined) updates.progress = input.progress;

    const { data, error } = await supabase
      .from('courses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`Course code "${input.code?.trim().toUpperCase()}" is already used.`);
      }
      throw new Error(error.message || 'Failed to update course.');
    }

    return mapDbCourseToFrontend(data);
  },

  // 4. Delete a course
  async deleteCourse(id: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('Authentication required to delete course.');
    }

    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message || 'Failed to delete course.');
    }
  },
};
