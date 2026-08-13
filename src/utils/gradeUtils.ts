// ─── Grade Utilities ───────────────────────────────────────────────────────────
// Centralized grading scale — change here to affect the entire app

export function pctToLetterGrade(pct: number): string {
  if (pct >= 97) return 'A+';
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A-';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B-';
  if (pct >= 77) return 'C+';
  if (pct >= 73) return 'C';
  if (pct >= 70) return 'C-';
  if (pct >= 67) return 'D+';
  if (pct >= 60) return 'D';
  return 'F';
}

export function scoreToPercent(score: number, maxScore: number): number {
  if (maxScore <= 0) return 0;
  return Math.round((score / maxScore) * 100 * 10) / 10; // 1 decimal
}

// ─── GPA Calculation ────────────────────────────────────────────────────────────
// Converts letter grade → 4.0 scale GPA point

export function letterToGpaPoint(letter: string): number {
  const map: Record<string, number> = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0,
    'F': 0.0,
  };
  return map[letter] ?? 0.0;
}

/**
 * Weighted GPA approximation from a list of grade items.
 * Note: This is a weighted-average approximation, NOT an official institutional GPA.
 * Each item's weight_pct is treated as its credit weight relative to the total.
 */
export interface GradeForGpa {
  score: number;
  maxScore: number;
  weight: number; // weight_pct 0–100
}

export function calculateGpa(grades: GradeForGpa[]): number | null {
  if (grades.length === 0) return null;

  const totalWeight = grades.reduce((acc, g) => acc + g.weight, 0);
  if (totalWeight === 0) return null;

  const weightedSum = grades.reduce((acc, g) => {
    const pct = scoreToPercent(g.score, g.maxScore);
    const letter = pctToLetterGrade(pct);
    const gpaPoint = letterToGpaPoint(letter);
    return acc + gpaPoint * g.weight;
  }, 0);

  const raw = weightedSum / totalWeight;
  return Math.round(raw * 100) / 100; // 2 decimal places
}

/**
 * Average percentage across all grade items (simple, not weighted)
 */
export function calculateAveragePercent(grades: GradeForGpa[]): number {
  if (grades.length === 0) return 0;
  const sum = grades.reduce((acc, g) => acc + scoreToPercent(g.score, g.maxScore), 0);
  return Math.round(sum / grades.length);
}
