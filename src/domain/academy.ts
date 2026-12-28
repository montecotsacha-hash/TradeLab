import type { BadgeDefinition, LessonProgress } from '../types';
import {
  COURSE_BADGES,
  COURSE_MODULES,
  INFINITE_LESSON_COUNT,
  LESSONS_META,
  TOTAL_LESSONS,
  getModuleLessonsMeta,
  type LessonMeta,
} from '../data/courseMeta';
import {
  INFINITE_MODULE_ID,
  getInfiniteLessonMeta,
  infiniteLessonId,
  parseInfiniteLessonId,
} from '../data/lessons/infinite';

/** Numéros d'ordre des leçons générées terminées, triés croissants. */
function completedInfiniteOrdinals(progress: Record<string, LessonProgress>): number[] {
  const ordinals: number[] = [];
  for (const record of Object.values(progress)) {
    if (!record?.completed) continue;
    const id = record.lessonId ?? record.id;
    const ordinal = parseInfiniteLessonId(id);
    if (ordinal !== null) ordinals.push(ordinal);
  }
  return ordinals.sort((a, b) => a - b);
}

export function completedLessonIds(progress: Record<string, LessonProgress>): string[] {
  const curated = LESSONS_META.filter((lesson) => progress[lesson.id]?.completed).map((lesson) => lesson.id);
  const generated = completedInfiniteOrdinals(progress).map((ordinal) => infiniteLessonId(ordinal));
  return [...curated, ...generated];
}

export function getNextLesson(progress: Record<string, LessonProgress>): LessonMeta | null {
  const curated = LESSONS_META.find((lesson) => !progress[lesson.id]?.completed);
  if (curated) return curated;
  // Parcours guidé terminé : on enchaîne sur l'entraînement illimité, sans plafond.
  // La progression étant finie, la boucle trouve toujours une leçon non terminée.
  for (let ordinal = 1; ; ordinal += 1) {
    if (!progress[infiniteLessonId(ordinal)]?.completed) return getInfiniteLessonMeta(ordinal);
  }
}

export function getNextLessonAfter(lessonId: string): LessonMeta | null {
  const ordinal = parseInfiniteLessonId(lessonId);
  if (ordinal !== null) return getInfiniteLessonMeta(ordinal + 1);
  const index = LESSONS_META.findIndex((lesson) => lesson.id === lessonId);
  if (index === -1) return null;
  if (index < LESSONS_META.length - 1) return LESSONS_META[index + 1];
  // Dernière leçon du parcours guidé : la suite continue dans l'entraînement illimité.
  return getInfiniteLessonMeta(1);
}

/** Leçon précédente dans l'ordre d'affichage (parcours guidé puis entraînement illimité). */
export function getPreviousLessonBefore(lessonId: string): LessonMeta | null {
  const ordinal = parseInfiniteLessonId(lessonId);
  if (ordinal !== null) {
    return ordinal <= 1 ? LESSONS_META[LESSONS_META.length - 1] ?? null : getInfiniteLessonMeta(ordinal - 1);
  }
  const index = LESSONS_META.findIndex((lesson) => lesson.id === lessonId);
  if (index <= 0) return null;
  return LESSONS_META[index - 1];
}

export interface ModuleProgress {
  moduleId: string;
  total: number;
  completed: number;
  pct: number;
}

export function getModuleProgress(
  moduleId: string,
  progress: Record<string, LessonProgress>,
  libraryCount = INFINITE_LESSON_COUNT,
): ModuleProgress {
  if (moduleId === INFINITE_MODULE_ID) {
    const total = Math.max(libraryCount, ...completedInfiniteOrdinals(progress), INFINITE_LESSON_COUNT);
    const completed = completedInfiniteOrdinals(progress).length;
    return { moduleId, total, completed, pct: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }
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

export function getOverallProgress(
  progress: Record<string, LessonProgress>,
  libraryCount = INFINITE_LESSON_COUNT,
): OverallProgress {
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
  // Le total grandit avec la bibliothèque illimitée, et ne peut jamais être inférieur
  // au plus grand numéro de leçon générée déjà terminée.
  const highestDone = completedInfiniteOrdinals(progress).at(-1) ?? 0;
  const generatedTotal = Math.max(INFINITE_LESSON_COUNT, Math.trunc(libraryCount) || 0, highestDone);
  const total = TOTAL_LESSONS + generatedTotal;
  return {
    completed,
    total,
    pct: total > 0 ? Math.round((completed / total) * 100) : 0,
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
  const curated = LESSONS_META.find((lesson) => lesson.id === lessonId);
  if (curated) return curated;
  const ordinal = parseInfiniteLessonId(lessonId);
  return ordinal === null ? undefined : getInfiniteLessonMeta(ordinal);
}
