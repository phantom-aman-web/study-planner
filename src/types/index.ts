export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'on_hold' | 'In Progress' | 'Done' | 'On Hold';
export type TaskType = 'assignment' | 'event' | 'task';
export type TimerPhase = 'idle' | 'running' | 'paused' | 'completed';

export type SubjectCategory = 
  | 'Art & Design' 
  | 'English' 
  | 'Mathematics' 
  | 'Computer Science' 
  | 'Physics' 
  | 'Chemistry'
  | 'General';

export interface TaskItem {
  id: string;
  userId?: string;
  courseId?: string | null;
  type: TaskType;
  title: string;
  subjectCategory: SubjectCategory;
  dueAt: string | null; // ISO Timestamp e.g. "2026-08-18T09:00:00Z"
  status: TaskStatus;
  completedAt?: string | null;
  iconType?: string;
  createdAt?: string;

  // Backwards compatibility UI helpers
  dueDate?: string; // Formatted date string
  dueTime?: string; // Formatted time string
  dayNumber?: number; // Day of month e.g. 15
  completed?: boolean;
  color?: string;
}

export interface CreateTaskInput {
  title: string;
  courseId?: string | null;
  type?: TaskType;
  subjectCategory?: SubjectCategory;
  dueAt?: string | null;
  status?: TaskStatus;
  iconType?: string;
}

export interface UpdateTaskInput {
  title?: string;
  courseId?: string | null;
  type?: TaskType;
  subjectCategory?: SubjectCategory;
  dueAt?: string | null;
  status?: TaskStatus;
  completedAt?: string | null;
  iconType?: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: SubjectCategory;
  dueDate: string;
  dueTime: string;
  dayNumber?: number;
  completed: boolean;
  color: string;
  status?: TaskStatus;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  subject: SubjectCategory;
  timeSlot: string;
  dayNumber?: number;
  status: TaskStatus;
  iconType: 'microphone' | 'activity' | 'coffee' | 'book' | 'code' | 'calculator';
}

export interface CourseSummary {
  id: string;
  userId?: string;
  title: string; // maps to DB 'name'
  code: string;
  instructor?: string;
  progress: number; // percentage 0-100
  tasksCompleted: number;
  totalTasks: number;
  examsCount: number;
  bgPastel: 'yellow' | 'pink' | 'lavender' | 'mint' | 'sky';
  grade?: string; // maps to DB 'target_grade' e.g. "A"
  colorHex?: string;
}

export interface CreateCourseInput {
  title: string;
  code: string;
  instructor?: string;
  grade?: string;
  bgPastel: 'yellow' | 'pink' | 'lavender' | 'mint' | 'sky';
  progress?: number;
}

export interface UpdateCourseInput {
  title?: string;
  code?: string;
  instructor?: string;
  grade?: string;
  bgPastel?: 'yellow' | 'pink' | 'lavender' | 'mint' | 'sky';
  progress?: number;
}

/** GradeItem is now sourced from Supabase via gradeService — kept as alias for legacy code */
export interface GradeItem {
  id: string;
  userId?: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  assignmentTitle: string;
  score: number;
  maxScore: number;
  weight: number;
  letterGrade: string;
  percent?: number;
  createdAt?: string;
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

export interface SettingsState {
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  emailAlerts: boolean;
  soundEnabled: boolean;
  defaultPomodoroLength: number;
}

export interface UserProfile {
  id?: string;
  name: string;
  role: string;
  avatarUrl: string;
  /** Actual current GPA — calculated from grades, never hardcoded */
  gpa?: number;
  /** Target GPA from profiles.target_gpa — displayed separately from calculated GPA */
  targetGpa?: number;
  email: string;
}

export type TimerMode = 'work' | 'shortBreak' | 'longBreak' | 'custom';
export type AuthModalMode = 'login' | 'signup';
