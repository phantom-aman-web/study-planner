import { supabase } from '../lib/supabase';
import { TaskItem, CreateTaskInput, UpdateTaskInput } from '../types';

export function mapDbTaskToFrontend(row: any): TaskItem {
  const dueAtDate = row.due_at ? new Date(row.due_at) : null;
  const isCompleted = row.status === 'completed' || row.status === 'Done';
  
  const dueDateStr = dueAtDate 
    ? dueAtDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    : 'No Deadline';
    
  const dueTimeStr = dueAtDate
    ? dueAtDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase()
    : '09:00 am';

  const dayNumber = dueAtDate ? dueAtDate.getDate() : new Date().getDate();

  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    type: row.type || 'assignment',
    title: row.title,
    subjectCategory: row.subject_category || 'General',
    dueAt: row.due_at,
    status: row.status || 'pending',
    completedAt: row.completed_at,
    iconType: row.icon_type || 'book',
    createdAt: row.created_at,
    dueDate: dueDateStr,
    dueTime: dueTimeStr,
    dayNumber,
    completed: isCompleted,
    color: row.subject_category === 'Mathematics' 
      ? '#10B981' 
      : row.subject_category === 'Computer Science' 
      ? '#8B5CF6' 
      : row.subject_category === 'Physics'
      ? '#F59E0B'
      : '#06B6D4',
  };
}

export const taskService = {
  // 1. Get tasks for currently authenticated user
  async getTasks(): Promise<TaskItem[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('due_at', { ascending: true, nullsFirst: false });

    if (error) {
      console.error('Error fetching tasks from Supabase:', error.message);
      throw new Error(error.message);
    }

    return (data || []).map(mapDbTaskToFrontend);
  },

  // 2. Create a new task
  async createTask(input: CreateTaskInput): Promise<TaskItem> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('Authentication required to create a task.');
    }

    const newRow = {
      user_id: user.id,
      course_id: input.courseId || null,
      type: input.type || 'assignment',
      title: input.title.trim(),
      subject_category: input.subjectCategory || 'General',
      due_at: input.dueAt || new Date().toISOString(),
      status: input.status || 'pending',
      icon_type: input.iconType || 'book',
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert(newRow)
      .select()
      .single();

    if (error) {
      console.error('Error creating task:', error.message);
      throw new Error(error.message || 'Failed to create task.');
    }

    return mapDbTaskToFrontend(data);
  },

  // 3. Update an existing task
  async updateTask(id: string, input: UpdateTaskInput): Promise<TaskItem> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('Authentication required to update task.');
    }

    const updates: Record<string, any> = {};
    if (input.title !== undefined) updates.title = input.title.trim();
    if (input.courseId !== undefined) updates.course_id = input.courseId;
    if (input.type !== undefined) updates.type = input.type;
    if (input.subjectCategory !== undefined) updates.subject_category = input.subjectCategory;
    if (input.dueAt !== undefined) updates.due_at = input.dueAt;
    if (input.status !== undefined) updates.status = input.status;
    if (input.completedAt !== undefined) updates.completed_at = input.completedAt;
    if (input.iconType !== undefined) updates.icon_type = input.iconType;

    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating task:', error.message);
      throw new Error(error.message || 'Failed to update task.');
    }

    return mapDbTaskToFrontend(data);
  },

  // 4. Toggle completion status
  async completeTask(id: string, completed: boolean): Promise<TaskItem> {
    const status = completed ? 'completed' : 'pending';
    const completedAt = completed ? new Date().toISOString() : null;
    return this.updateTask(id, { status, completedAt });
  },

  // 5. Delete a task
  async deleteTask(id: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('Authentication required to delete task.');
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting task:', error.message);
      throw new Error(error.message || 'Failed to delete task.');
    }
  },
};
