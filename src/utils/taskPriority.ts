import { TaskItem, TaskStatus } from '../types';

export interface PriorityTask extends TaskItem {
  priorityScore: number;
  priorityReason: string;
}

export function calculateTaskPriority(task: TaskItem): PriorityTask {
  let score = 0;
  const reasons: string[] = [];

  // Exclude completed/on hold tasks entirely or score them very low
  if (task.status === 'completed' || task.status === 'Done') {
    return { ...task, priorityScore: -100, priorityReason: 'Completed' };
  }
  if (task.status === 'on_hold') {
    return { ...task, priorityScore: -50, priorityReason: 'On Hold' };
  }

  // Base score for in progress
  if (task.status === 'in_progress' || task.status === 'In Progress') {
    score += 15;
    reasons.push('In Progress');
  }

  // Type scoring
  if (task.type === 'assignment') {
    score += 10;
    reasons.push('Assignment');
  } else if (task.type === 'event') {
    score += 5;
  }

  // Date proximity scoring
  if (task.dueAt) {
    const due = new Date(task.dueAt);
    const now = new Date();
    
    // Normalize to start of day for accurate day-diff calculation
    const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const diffTime = dueDay.getTime() - nowDay.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      score += 100;
      reasons.push('Overdue');
    } else if (diffDays === 0) {
      score += 80;
      reasons.push('Due Today');
    } else if (diffDays === 1) {
      score += 60;
      reasons.push('Due Tomorrow');
    } else if (diffDays <= 3) {
      score += 40;
      reasons.push(`Due in ${diffDays} days`);
    } else if (diffDays <= 7) {
      score += 20;
    }
  }

  return {
    ...task,
    priorityScore: score,
    priorityReason: reasons.join(' · ') || 'Upcoming',
  };
}

export function getNextBestAction(tasks: TaskItem[]): PriorityTask | null {
  const incompleteTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.status !== 'Done' && t.status !== 'on_hold'
  );

  if (incompleteTasks.length === 0) return null;

  const scoredTasks = incompleteTasks.map(calculateTaskPriority);
  
  // Sort by score descending. If tie, sort by due date ascending
  scoredTasks.sort((a, b) => {
    if (a.priorityScore !== b.priorityScore) {
      return b.priorityScore - a.priorityScore; // higher score first
    }
    
    if (a.dueAt && b.dueAt) {
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    }
    if (a.dueAt) return -1;
    if (b.dueAt) return 1;
    
    return 0;
  });

  return scoredTasks[0];
}
