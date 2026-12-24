import type { BadgeDefinition, LessonProgress } from '../types';
import {
  COURSE_BADGES,
  COURSE_MODULES,
  LESSONS_META,
  TOTAL_LESSONS,
  getModuleLessonsMeta,
  type LessonMeta,
} from '../data/courseMeta';

export function completedLessonIds(progress: Record<string, LessonProgress>): string[] {
  return LESSONS_META.filter((lesson) => progress[lesson.id]?.completed).map((lesson) => lesson.id);
}

export function getNextLesson(progress: Record<string, LessonProgress>): LessonMeta | null {
  return LESSONS_META.find((lesson) => !progress[lesson.id]?.completed) ?? null;
}

export function getNextLessonAfter(lessonId: string): LessonMeta | null {
  const index = LESSONS_META.findIndex((lesson) => lesson.id === lessonId);
  if (index === -1 || index === LESSONS_META.length - 1) return null;
  return LESSONS_META[index + 1];
}

export interface ModuleProgress {
  moduleId: string;
  total: number;
  completed: number;
  pct: number;
}

export function getModuleProgress(moduleId: string, progress: Record<string, LessonProgress>): ModuleProgress {
  const lessons = getModuleLessonsMeta(moduleId);
  const completed = lessons.filter((lesson) => progress[lesson.id]?.completed).length;
  return {
    moduleId,
    total: lessons.length,
    completed,
    pct: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
  };
}

export interface OverallProgress {
  completed: number;
  total: number;
  pct: number;
  levelLabel: string;
  modulesCompleted: number;
  averageScore: number | null;
}

export function getOverallProgress(progress: Record<string, LessonProgress>): OverallProgress {
  const completedIds = completedLessonIds(progress);
  const completed = completedIds.length;
  const scores = completedIds
    .map((id) => progress[id]?.score)
    .filter((score): score is number => typeof score === 'number' && Number.isFinite(score));
  const modulesCompleted = COURSE_MODULES.filter((module) => {
    const stats = getModuleProgress(module.id, progress);
    return stats.total > 0 && stats.completed === stats.total;
  }).length;
  const levelLabel = completed < 10 ? 'Débutant' : completed < 40 ? 'Intermédiaire' : completed < 90 ? 'Avancé' : 'Expert';
  return {
    completed,
    total: TOTAL_LESSONS,
    pct: TOTAL_LESSONS > 0 ? Math.round((completed / TOTAL_LESSONS) * 100) : 0,
    levelLabel,
    modulesCompleted,
    averageScore: scores.length > 0 ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
  };
}

export function computeBadges(progress: Record<string, LessonProgress>): { definition: BadgeDefinition; earned: boolean }[] {
  const completed = completedLessonIds(progress);
  return COURSE_BADGES.map((definition) => ({ definition, earned: definition.earned(completed) }));
}

export function countEarnedBadges(progress: Record<string, LessonProgress>): number {
  return computeBadges(progress).filter((badge) => badge.earned).length;
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Ancienne série calculée uniquement depuis les leçons terminées (conservée pour compatibilité). */
export function computeLearningStreak(progress: Record<string, LessonProgress>, now = new Date()): number {
  const activeDays = new Set<string>();
  for (const record of Object.values(progress)) {
    if (record.completed && record.completedAt) {
      const date = new Date(record.completedAt);
      if (!Number.isNaN(date.getTime())) activeDays.add(localDateKey(date));
    }
  }
  if (activeDays.size === 0) return 0;

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!activeDays.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDays.has(localDateKey(cursor))) return 0;
  }
  let streak = 0;
  while (activeDays.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function findLesson(lessonId: string): LessonMeta | undefined {
  return LESSONS_META.find((lesson) => lesson.id === lessonId);
}
