import { supabase } from '../lib/supabase';

export interface StudySession {
  id: string;
  userId: string;
  courseId: string | null;
  mode: 'work' | 'shortBreak' | 'longBreak';
  durationMinutes: number;
  startedAt: string;       // ISO timestamp
  completedAt: string | null;
}

function mapRow(row: any): StudySession {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id ?? null,
    mode: row.mode,
    durationMinutes: row.duration_minutes,
    startedAt: row.started_at,
    completedAt: row.completed_at ?? null,
  };
}

// ── Start a new work session row in Supabase ──────────────────────────────────
export async function startStudySession(
  mode: 'work' | 'shortBreak' | 'longBreak',
  durationMinutes: number,
  courseId?: string | null
): Promise<StudySession> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('study_sessions')
    .insert({
      user_id: user.id,
      course_id: courseId ?? null,
      mode,
      duration_minutes: durationMinutes,
      started_at: new Date().toISOString(),
      completed_at: null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapRow(data);
}

// ── Mark a session completed ──────────────────────────────────────────────────
export async function completeStudySession(id: string): Promise<StudySession> {
  const { data, error } = await supabase
    .from('study_sessions')
    .update({ completed_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapRow(data);
}

// ── Delete an abandoned session (reset before completion) ─────────────────────
export async function abandonStudySession(id: string): Promise<void> {
  const { error } = await supabase
    .from('study_sessions')
    .delete()
    .eq('id', id);
  if (error) console.warn('Could not abandon session:', error.message);
}

// ── Fetch all sessions for the current user ───────────────────────────────────
export async function getStudySessions(): Promise<StudySession[]> {
  const { data, error } = await supabase
    .from('study_sessions')
    .select('*')
    .not('completed_at', 'is', null)  // only completed
    .order('started_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

// ── Completed sessions that started today (local midnight → now) ──────────────
export async function getTodayStudySessions(): Promise<StudySession[]> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('study_sessions')
    .select('*')
    .not('completed_at', 'is', null)
    .gte('started_at', todayStart.toISOString())
    .order('started_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

// ── Completed sessions from the past 7 days ───────────────────────────────────
export async function getWeeklyStudySessions(): Promise<StudySession[]> {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const { data, error } = await supabase
    .from('study_sessions')
    .select('*')
    .not('completed_at', 'is', null)
    .gte('started_at', weekAgo.toISOString())
    .order('started_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

// ── Convenience: total focused minutes today ──────────────────────────────────
export async function getTodayFocusMinutes(): Promise<number> {
  const sessions = await getTodayStudySessions();
  // Only work sessions count toward focus time
  return sessions
    .filter((s) => s.mode === 'work')
    .reduce((acc, s) => acc + s.durationMinutes, 0);
}
