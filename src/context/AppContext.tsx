import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { courseService } from '../services/courseService';
import { taskService } from '../services/taskService';
import { gradeService, DbGrade, CreateGradeInput, UpdateGradeInput } from '../services/gradeService';
import { profileService } from '../services/profileService';
import { settingsService } from '../services/settingsService';
import {
  startStudySession,
  completeStudySession,
  abandonStudySession,
  getTodayStudySessions,
  StudySession,
} from '../services/studySessionService';
import { calculateGpa } from '../utils/gradeUtils';
import {
  Assignment,
  ScheduleEvent,
  CourseSummary,
  CreateCourseInput,
  UpdateCourseInput,
  TaskItem,
  CreateTaskInput,
  UpdateTaskInput,
  TimerPhase,
  GradeItem,
  TimerMode,
  UserProfile,
  SettingsState,
  AuthModalMode,
} from '../types';
import {
  initialUser,
  initialAssignments,
  initialEvents,
  initialCourses,
  initialGradeItems,
  initialSettings,
} from '../data/mockData';
import { useToast } from './ToastContext';

// ─── Context Shape ─────────────────────────────────────────────────────────────

interface AppContextType {
  activeView: 'landing' | 'dashboard';
  setActiveView: (view: 'landing' | 'dashboard') => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
  quickAddModalOpen: boolean;
  setQuickAddModalOpen: (open: boolean) => void;

  // ── Auth ────────────────────────────────────────────────────────────────────
  session: Session | null;
  authUser: User | null;
  authLoading: boolean;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  logout: () => Promise<void>;

  // ── Profile ─────────────────────────────────────────────────────────────────
  user: UserProfile;
  updateUser: (updated: Partial<UserProfile>) => void;
  saveProfile: (input: { name?: string; role?: string; targetGpa?: number; avatarUrl?: string | null }) => Promise<void>;
  profileSaving: boolean;

  // ── Courses ─────────────────────────────────────────────────────────────────
  courses: CourseSummary[];
  coursesLoading: boolean;
  fetchCourses: () => Promise<void>;
  addCourse: (c: CreateCourseInput) => Promise<CourseSummary>;
  updateCourse: (id: string, c: UpdateCourseInput) => Promise<CourseSummary>;
  removeCourse: (id: string) => Promise<void>;

  // ── Tasks ───────────────────────────────────────────────────────────────────
  tasks: TaskItem[];
  tasksLoading: boolean;
  fetchTasks: () => Promise<void>;
  addTask: (input: CreateTaskInput) => Promise<TaskItem>;
  updateTask: (id: string, input: UpdateTaskInput) => Promise<TaskItem>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  totalTasksCount: number;
  completedTasksCount: number;
  completionPercentage: number;

  // ── Grades ──────────────────────────────────────────────────────────────────
  grades: DbGrade[];
  gradesLoading: boolean;
  fetchGrades: () => Promise<void>;
  addGrade: (input: CreateGradeInput) => Promise<DbGrade>;
  editGrade: (id: string, input: UpdateGradeInput) => Promise<DbGrade>;
  removeGrade: (id: string) => Promise<void>;

  // Calculated GPA (from real grades — NOT a stored value)
  calculatedGpa: number | null;

  // Legacy compatibility (kept so unmodified components don't break)
  gradeItems: GradeItem[];
  addGradeItem: (item: Omit<GradeItem, 'id'>) => void;

  // ── Pomodoro / Focus Timer ──────────────────────────────────────────────────
  timerMode: TimerMode;
  timerPhase: TimerPhase;
  timeRemaining: number;
  isTimerRunning: boolean;
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
  customPomodoroMinutes: number;
  setCustomPomodoroMinutes: (m: number) => void;
  completedSessions: number;
  todayFocusMinutes: number;
  todaySessionCount: number;
  focusStatsLoading: boolean;
  setTimerMode: (mode: TimerMode) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  toggleTimer: () => void;

  // ── Legacy mock data for unauthenticated views ──────────────────────────────
  assignments: Assignment[];
  toggleAssignmentComplete: (id: string) => void;
  addAssignment: (a: Omit<Assignment, 'id'>) => void;
  deleteAssignment: (id: string) => void;
  scheduleEvents: ScheduleEvent[];
  updateEventStatus: (id: string, status: 'In Progress' | 'Done' | 'On Hold') => void;
  addScheduleEvent: (e: Omit<ScheduleEvent, 'id'>) => void;

  // ── Settings ────────────────────────────────────────────────────────────────
  settings: SettingsState;
  updateSettings: (s: Partial<SettingsState>) => void;
  saveSettings: (s: Partial<SettingsState>) => Promise<void>;
  toggleTheme: () => void;
  settingsSaving: boolean;

  // ── Misc ────────────────────────────────────────────────────────────────────
  selectedDate: number;
  setSelectedDate: (d: number) => void;
  
  editingTask: TaskItem | null;
  openTaskModal: (task?: TaskItem) => void;
  deletingTaskTarget: TaskItem | null;
  setDeletingTaskTarget: (task: TaskItem | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// ─── Provider ──────────────────────────────────────────────────────────────────

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // UI
  const [activeView, setActiveView] = useState<'landing' | 'dashboard'>('landing');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNavTabState, setActiveNavTabState] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('view') || 'dashboard';
    }
    return 'dashboard';
  });
  const [quickAddModalOpen, setQuickAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [deletingTaskTarget, setDeletingTaskTarget] = useState<TaskItem | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  
  const { showToast } = useToast();

  // Auth
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signup');

  // Profile
  const [user, setUser] = useState<UserProfile>(initialUser);
  const [profileSaving, setProfileSaving] = useState(false);

  // Courses
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);

  // Tasks
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  // Grades
  const [grades, setGrades] = useState<DbGrade[]>([]);
  const [gradesLoading, setGradesLoading] = useState(false);

  // Settings
  const [settings, setSettings] = useState<SettingsState>(initialSettings);
  const [settingsSaving, setSettingsSaving] = useState(false);

  // Legacy (unauthenticated demo only)
  const [assignments] = useState<Assignment[]>(initialAssignments);
  const [scheduleEvents] = useState<ScheduleEvent[]>(initialEvents);

  // Timer
  const [timerMode, setTimerModeState] = useState<TimerMode>('work');
  const [timerPhase, setTimerPhase] = useState<TimerPhase>('idle');
  const [timeRemaining, setTimeRemaining] = useState(25 * 60);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [customPomodoroMinutes, setCustomPomodoroMinutes] = useState(30);
  const activeSessionRef = useRef<StudySession | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartTimeRef = useRef<number | null>(null);
  const sessionDurationSecondsRef = useRef(25 * 60);

  // Focus stats
  const [todayFocusMinutes, setTodayFocusMinutes] = useState(0);
  const [todaySessionCount, setTodaySessionCount] = useState(0);
  const [focusStatsLoading, setFocusStatsLoading] = useState(false);

  // ── Derived ────────────────────────────────────────────────────────────────
  const completedSessions = todaySessionCount;
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.status === 'completed' || t.status === 'Done').length;
  const completionPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  const calculatedGpa = calculateGpa(grades.map((g) => ({ score: g.score, maxScore: g.maxScore, weight: g.weight })));

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getModeSeconds = useCallback(
    (mode: TimerMode) => {
      if (mode === 'work') return (settings.defaultPomodoroLength ?? 25) * 60;
      if (mode === 'shortBreak') return 5 * 60;
      if (mode === 'custom') return Math.max(1, customPomodoroMinutes) * 60;
      return 15 * 60; // longBreak
    },
    [settings.defaultPomodoroLength, customPomodoroMinutes]
  );

  const clearTimerInterval = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const refreshFocusStats = useCallback(async () => {
    try {
      const s = await getTodayStudySessions();
      const work = s.filter((x) => x.mode === 'work');
      setTodayFocusMinutes(work.reduce((a, x) => a + x.durationMinutes, 0));
      setTodaySessionCount(work.length);
    } catch { /* non-critical */ }
  }, []);

  // ── Load all user data ────────────────────────────────────────────────────

  const loadUserData = useCallback(async (userId: string) => {
    setCoursesLoading(true);
    setTasksLoading(true);
    setGradesLoading(true);
    setFocusStatsLoading(true);

    try {
      const [coursesData, tasksData, gradesData, todaySessions, profileData, settingsData] = await Promise.all([
        courseService.getCourses(),
        taskService.getTasks(),
        gradeService.getGrades(),
        getTodayStudySessions(),
        profileService.getProfile(),
        settingsService.getSettings(),
      ]);

      setCourses(coursesData);
      setTasks(tasksData);
      setGrades(gradesData);

      const work = todaySessions.filter((s) => s.mode === 'work');
      setTodayFocusMinutes(work.reduce((a, s) => a + s.durationMinutes, 0));
      setTodaySessionCount(work.length);

      if (profileData) {
        setUser((prev) => ({
          ...prev,
          name: profileData.fullName || prev.name,
          role: profileData.roleMajor || prev.role,
          avatarUrl: profileData.avatarUrl || prev.avatarUrl,
          targetGpa: profileData.targetGpa,
        }));
      }

      if (settingsData) {
        setSettings({
          theme: settingsData.theme,
          notificationsEnabled: settingsData.notificationsEnabled,
          soundEnabled: settingsData.soundEnabled,
          emailAlerts: true, // not in DB, kept in local state only
          defaultPomodoroLength: settingsData.defaultPomodoroMin,
        });
      }
    } catch (err) {
      console.error('Failed to load user data:', err);
    } finally {
      setCoursesLoading(false);
      setTasksLoading(false);
      setGradesLoading(false);
      setFocusStatsLoading(false);
    }
  }, []);

  // ── Auth listener ──────────────────────────────────────────────────────────

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthUser(session?.user ?? null);
      if (session?.user) {
        setActiveView('dashboard');
        // Do not reset activeNavTab here, it's handled by URL init
        loadUserData(session.user.id);
      } else {
        setActiveView('landing');
        setCourses(initialCourses);
      }
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthUser(session?.user ?? null);
      if (session?.user) {
        const email = session.user.email ?? '';
        const name = session.user.user_metadata?.full_name ?? email.split('@')[0];
        setUser((prev) => ({ ...prev, name, email }));
        setActiveView('dashboard');
        loadUserData(session.user.id);
      } else {
        setActiveView('landing');
        setCourses(initialCourses);
        setTasks([]);
        setGrades([]);
        clearTimerInterval();
        setTimerPhase('idle');
        activeSessionRef.current = null;
      }
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── URL Sync for Navigation ─────────────────────────────────────────────────

  const setActiveNavTab = useCallback((tab: string) => {
    setActiveNavTabState(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('view', tab);
      window.history.pushState({}, '', url.toString());
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const view = params.get('view');
      if (view) {
        setActiveNavTabState(view);
      } else {
        setActiveNavTabState('dashboard');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // ── Dark mode sync ─────────────────────────────────────────────────────────

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  // ── Timer tick (wall-clock) ───────────────────────────────────────────────

  const tickTimer = useCallback(() => {
    if (sessionStartTimeRef.current === null) return;
    const elapsed = Math.floor((Date.now() - sessionStartTimeRef.current) / 1000);
    const remaining = Math.max(0, sessionDurationSecondsRef.current - elapsed);
    setTimeRemaining(remaining);

    if (remaining === 0) {
      clearTimerInterval();
      setTimerPhase('completed');
      if (activeSessionRef.current) {
        completeStudySession(activeSessionRef.current.id)
          .then(() => { 
            activeSessionRef.current = null; 
            refreshFocusStats();
            showToast("Focus session completed!", "Great job staying focused.", 'success');
          })
          .catch((e) => {
            console.error('Complete session failed:', e);
            showToast("Session save failed", e.message, 'error');
          });
      }
    }
  }, [refreshFocusStats]);

  useEffect(() => {
    if (timerPhase === 'running' && intervalRef.current === null) {
      intervalRef.current = setInterval(tickTimer, 1000);
    }
  }, [tickTimer, timerPhase]);

  useEffect(() => () => clearTimerInterval(), []);

  // ── Timer Actions ──────────────────────────────────────────────────────────

  const startTimer = useCallback(async () => {
    if (activeSessionRef.current) {
      await abandonStudySession(activeSessionRef.current.id).catch(() => {});
      activeSessionRef.current = null;
    }
    const dur = getModeSeconds(timerMode);
    sessionDurationSecondsRef.current = dur;
    sessionStartTimeRef.current = Date.now();
    setTimeRemaining(dur);
    setTimerPhase('running');

    if ((timerMode === 'work' || timerMode === 'custom') && authUser) {
      try {
        const durationMinutes = Math.max(1, Math.round(dur / 60));
        const s = await startStudySession('work', durationMinutes, selectedCourseId);
        activeSessionRef.current = s;
      } catch (e: any) {
        console.error('Start session failed:', e);
        showToast("Failed to start session", e.message, 'error');
        // Do not return here, we still want the timer to visually run even if DB fails
      }
    }

    clearTimerInterval();
    intervalRef.current = setInterval(tickTimer, 1000);
  }, [timerMode, getModeSeconds, tickTimer, authUser, selectedCourseId]);

  const pauseTimer = useCallback(() => {
    if (timerPhase !== 'running') return;
    clearTimerInterval();
    if (sessionStartTimeRef.current !== null) {
      const elapsed = Math.floor((Date.now() - sessionStartTimeRef.current) / 1000);
      sessionDurationSecondsRef.current = Math.max(0, sessionDurationSecondsRef.current - elapsed);
    }
    sessionStartTimeRef.current = null;
    setTimerPhase('paused');
  }, [timerPhase]);

  const resumeTimer = useCallback(() => {
    if (timerPhase !== 'paused') return;
    sessionDurationSecondsRef.current = timeRemaining;
    sessionStartTimeRef.current = Date.now();
    setTimerPhase('running');
    clearTimerInterval();
    intervalRef.current = setInterval(tickTimer, 1000);
  }, [timerPhase, timeRemaining, tickTimer]);

  const resetTimer = useCallback(async () => {
    clearTimerInterval();
    sessionStartTimeRef.current = null;
    if (activeSessionRef.current) {
      await abandonStudySession(activeSessionRef.current.id).catch(() => {});
      activeSessionRef.current = null;
    }
    const dur = getModeSeconds(timerMode);
    sessionDurationSecondsRef.current = dur;
    setTimeRemaining(dur);
    setTimerPhase('idle');
  }, [timerMode, getModeSeconds]);

  const toggleTimer = useCallback(() => {
    if (timerPhase === 'idle' || timerPhase === 'completed') startTimer();
    else if (timerPhase === 'running') pauseTimer();
    else resumeTimer();
  }, [timerPhase, startTimer, pauseTimer, resumeTimer]);

  const handleSetTimerMode = useCallback(async (mode: TimerMode) => {
    if (timerPhase === 'running' || timerPhase === 'paused') {
      clearTimerInterval();
      if (activeSessionRef.current) {
        await abandonStudySession(activeSessionRef.current.id).catch(() => {});
        activeSessionRef.current = null;
      }
      sessionStartTimeRef.current = null;
    }
    setTimerModeState(mode);
    setTimerPhase('idle');
    const dur = getModeSeconds(mode);
    sessionDurationSecondsRef.current = dur;
    setTimeRemaining(dur);
  }, [timerPhase, getModeSeconds]);

  // ── Profile Persistence ───────────────────────────────────────────────────

  const saveProfile = async (input: { name?: string; role?: string; targetGpa?: number; avatarUrl?: string | null }) => {
    if (!authUser) return;
    setProfileSaving(true);
    try {
      const updated = await profileService.updateProfile({
        fullName: input.name,
        roleMajor: input.role,
        targetGpa: input.targetGpa,
        avatarUrl: input.avatarUrl,
      });
      setUser((prev) => ({
        ...prev,
        name: updated.fullName || prev.name,
        role: updated.roleMajor || prev.role,
        targetGpa: updated.targetGpa,
        avatarUrl: updated.avatarUrl ?? '',
      }));
      showToast("Profile saved");
    } catch (e: any) {
      showToast("Failed to save profile", e.message, 'error');
    } finally {
      setProfileSaving(false);
    }
  };

  const updateUser = (updated: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updated }));
  };

  // ── Settings Persistence ──────────────────────────────────────────────────

  const updateSettings = (s: Partial<SettingsState>) => {
    setSettings((prev) => ({ ...prev, ...s }));
  };

  const saveSettings = async (s: Partial<SettingsState>) => {
    setSettings((prev) => ({ ...prev, ...s }));
    if (!authUser) return;
    setSettingsSaving(true);
    try {
      await settingsService.updateSettings({
        theme: s.theme,
        notificationsEnabled: s.notificationsEnabled,
        soundEnabled: s.soundEnabled,
        defaultPomodoroMin: s.defaultPomodoroLength,
      });
      showToast("Settings saved");
    } catch (e: any) {
      console.error('Settings save failed:', e);
      showToast("Failed to save settings", e.message, 'error');
    } finally {
      setSettingsSaving(false);
    }
  };

  const toggleTheme = () => {
    const next = settings.theme === 'light' ? 'dark' : 'light';
    saveSettings({ theme: next });
  };

  // ── Grade CRUD ─────────────────────────────────────────────────────────────

  const handleAddGrade = async (input: CreateGradeInput): Promise<DbGrade> => {
    try {
      const created = await gradeService.createGrade(input);
      setGrades((prev) => [created, ...prev]);
      showToast("Grade added", `${input.assignmentTitle} recorded successfully.`);
      return created;
    } catch (e: any) {
      showToast("Failed to add grade", e.message, 'error');
      throw e;
    }
  };

  const handleEditGrade = async (id: string, input: UpdateGradeInput): Promise<DbGrade> => {
    try {
      const updated = await gradeService.updateGrade(id, input);
      setGrades((prev) => prev.map((g) => (g.id === id ? updated : g)));
      showToast("Grade updated");
      return updated;
    } catch (e: any) {
      showToast("Failed to update grade", e.message, 'error');
      throw e;
    }
  };

  const handleRemoveGrade = async (id: string): Promise<void> => {
    try {
      await gradeService.deleteGrade(id);
      setGrades((prev) => prev.filter((g) => g.id !== id));
      showToast("Grade deleted", undefined, 'info');
    } catch (e: any) {
      showToast("Failed to delete grade", e.message, 'error');
      throw e;
    }
  };

  // Legacy addGradeItem (kept so GradebookView works before full rewrite)
  const addGradeItem = (item: Omit<GradeItem, 'id'>) => {
    if (authUser && item.courseId) {
      handleAddGrade({
        courseId: item.courseId,
        assignmentTitle: item.assignmentTitle,
        score: item.score,
        maxScore: item.maxScore,
        weight: item.weight,
      }).catch(console.error);
    }
  };

  // GradeItem alias for legacy views (maps DbGrade → GradeItem shape)
  const gradeItems: GradeItem[] = grades.map((g) => ({
    id: g.id,
    userId: g.userId,
    courseId: g.courseId,
    courseCode: g.courseCode,
    courseTitle: g.courseTitle,
    assignmentTitle: g.assignmentTitle,
    score: g.score,
    maxScore: g.maxScore,
    weight: g.weight,
    letterGrade: g.letterGrade,
    percent: g.percent,
    createdAt: g.createdAt,
  }));

  // ── Course CRUD ────────────────────────────────────────────────────────────

  const handleAddCourse = async (input: CreateCourseInput): Promise<CourseSummary> => {
    if (session?.user) {
      try {
        const c = await courseService.createCourse(input);
        setCourses((prev) => [...prev, c]);
        showToast("Course created", `${input.code} added to your courses.`);
        return c;
      } catch (e: any) {
        showToast("Failed to create course", e.message, 'error');
        throw e;
      }
    }
    const mock: CourseSummary = { id: `c_${Date.now()}`, title: input.title, code: input.code.toUpperCase(), instructor: input.instructor ?? '', progress: input.progress ?? 0, tasksCompleted: 0, totalTasks: 0, examsCount: 0, bgPastel: input.bgPastel, grade: input.grade ?? 'A' };
    setCourses((prev) => [...prev, mock]);
    return mock;
  };

  const handleUpdateCourse = async (id: string, input: UpdateCourseInput): Promise<CourseSummary> => {
    if (session?.user) {
      try {
        const u = await courseService.updateCourse(id, input);
        setCourses((prev) => prev.map((c) => (c.id === id ? u : c)));
        showToast("Course updated");
        return u;
      } catch (e: any) {
        showToast("Failed to update course", e.message, 'error');
        throw e;
      }
    }
    let result!: CourseSummary;
    setCourses((prev) => prev.map((c) => { if (c.id !== id) return c; result = { ...c, ...input }; return result; }));
    return result;
  };

  const handleRemoveCourse = async (id: string): Promise<void> => {
    try {
      if (session?.user) await courseService.deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      // Also remove grades that were linked (cascade happens in DB, update local state)
      setGrades((prev) => prev.filter((g) => g.courseId !== id));
      showToast("Course deleted", undefined, 'info');
    } catch (e: any) {
      showToast("Failed to delete course", e.message, 'error');
      throw e;
    }
  };

  // ── Task CRUD ──────────────────────────────────────────────────────────────

  const handleAddTask = async (input: CreateTaskInput): Promise<TaskItem> => {
    if (session?.user) { 
      try {
        const t = await taskService.createTask(input); 
        setTasks((p) => [...p, t]); 
        showToast("Task added", `${input.title} recorded.`);
        return t; 
      } catch (e: any) {
        showToast("Failed to add task", e.message, 'error');
        throw e;
      }
    }
    const mock: TaskItem = { id: `t_${Date.now()}`, type: input.type ?? 'assignment', title: input.title, subjectCategory: input.subjectCategory ?? 'General', dueAt: input.dueAt ?? new Date().toISOString(), status: input.status ?? 'pending', completed: false, dueDate: 'Today', dueTime: '09:00 am', dayNumber: selectedDate };
    setTasks((p) => [...p, mock]);
    return mock;
  };

  const handleUpdateTask = async (id: string, input: UpdateTaskInput): Promise<TaskItem> => {
    if (session?.user) { 
      try {
        const t = await taskService.updateTask(id, input); 
        setTasks((p) => p.map((x) => (x.id === id ? t : x))); 
        showToast("Task updated");
        return t; 
      } catch (e: any) {
        showToast("Failed to update task", e.message, 'error');
        throw e;
      }
    }
    let result!: TaskItem;
    setTasks((p) => p.map((x) => { if (x.id !== id) return x; result = { ...x, ...input }; return result; }));
    return result;
  };

  const handleToggleTaskComplete = async (id: string): Promise<void> => {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    const done = t.status === 'completed' || t.status === 'Done';
    if (session?.user) { const u = await taskService.completeTask(id, !done); setTasks((p) => p.map((x) => (x.id === id ? u : x))); }
    else setTasks((p) => p.map((x) => x.id === id ? { ...x, status: !done ? 'completed' : 'pending', completed: !done } : x));
  };

  const handleDeleteTask = async (id: string): Promise<void> => {
    try {
      if (session?.user) await taskService.deleteTask(id);
      setTasks((p) => p.filter((x) => x.id !== id));
      showToast("Task deleted", undefined, 'info');
    } catch (e: any) {
      showToast("Failed to delete task", e.message, 'error');
      throw e;
    }
  };

  // ── Misc ──────────────────────────────────────────────────────────────────

  const openAuthModal = (mode: AuthModalMode = 'signup') => { setAuthModalMode(mode); setAuthModalOpen(true); };
  const closeAuthModal = () => setAuthModalOpen(false);

  const logout = async () => {
    clearTimerInterval();
    if (activeSessionRef.current) { await abandonStudySession(activeSessionRef.current.id).catch(() => {}); activeSessionRef.current = null; }
    setTimerPhase('idle');
    await supabase.auth.signOut().catch(() => {});
    setSession(null); setAuthUser(null);
    setCourses(initialCourses); setTasks([]); setGrades([]);
    setTodayFocusMinutes(0); setTodaySessionCount(0);
    setUser(initialUser);
    setSettings(initialSettings);
    setActiveView('landing');
  };

  const toggleSidebar = () => setSidebarCollapsed((p) => !p);
  const toggleAssignmentComplete = (id: string) => handleToggleTaskComplete(id);
  const addAssignment = (a: Omit<Assignment, 'id'>) => handleAddTask({ title: a.title, subjectCategory: a.subject, type: 'assignment' });
  const deleteAssignment = (id: string) => handleDeleteTask(id);
  const updateEventStatus = (id: string, status: 'In Progress' | 'Done' | 'On Hold') => {
    const mapped = status === 'Done' ? 'completed' : status === 'In Progress' ? 'in_progress' : 'on_hold';
    handleUpdateTask(id, { status: mapped as any });
  };
  const addScheduleEvent = (e: Omit<ScheduleEvent, 'id'>) => handleAddTask({ title: e.title, subjectCategory: e.subject, type: 'event', iconType: e.iconType });

  const openTaskModal = (task?: TaskItem) => {
    setEditingTask(task || null);
    setQuickAddModalOpen(true);
  };

  const isTimerRunning = timerPhase === 'running';

  // ── Provide ────────────────────────────────────────────────────────────────

  return (
    <AppContext.Provider value={{
      activeView, setActiveView,
      sidebarCollapsed, setSidebarCollapsed, toggleSidebar,
      activeNavTab: activeNavTabState, setActiveNavTab,
      quickAddModalOpen, setQuickAddModalOpen,
      editingTask, openTaskModal,
      deletingTaskTarget, setDeletingTaskTarget,
      session, authUser, authLoading,
      authModalOpen, authModalMode, openAuthModal, closeAuthModal, logout,
      user, updateUser, saveProfile, profileSaving,
      courses, coursesLoading, fetchCourses: () => loadUserData(authUser?.id ?? ''),
      addCourse: handleAddCourse, updateCourse: handleUpdateCourse, removeCourse: handleRemoveCourse,
      tasks, tasksLoading, fetchTasks: () => loadUserData(authUser?.id ?? ''),
      addTask: handleAddTask, updateTask: handleUpdateTask, deleteTask: handleDeleteTask, toggleTaskComplete: handleToggleTaskComplete,
      totalTasksCount, completedTasksCount, completionPercentage,
      grades, gradesLoading, fetchGrades: () => loadUserData(authUser?.id ?? ''),
      addGrade: handleAddGrade, editGrade: handleEditGrade, removeGrade: handleRemoveGrade,
      calculatedGpa,
      gradeItems, addGradeItem,
      timerMode, timerPhase, timeRemaining, isTimerRunning,
      selectedCourseId, setSelectedCourseId,
      customPomodoroMinutes, setCustomPomodoroMinutes,
      completedSessions, todayFocusMinutes, todaySessionCount, focusStatsLoading,
      setTimerMode: handleSetTimerMode, startTimer, pauseTimer, resumeTimer, resetTimer, toggleTimer,
      assignments, toggleAssignmentComplete, addAssignment, deleteAssignment,
      scheduleEvents, updateEventStatus, addScheduleEvent,
      settings, updateSettings, saveSettings, toggleTheme, settingsSaving,
      selectedDate, setSelectedDate,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
