import { describe, expect, it } from 'vitest';
import { INFINITE_LESSON_COUNT, LESSONS_META, TOTAL_LESSONS } from '../data/courseMeta';
import { INFINITE_MODULE_ID, infiniteLessonId } from '../data/lessons/infinite';
import type { LessonProgress } from '../types';
import {
  completedLessonIds,
  computeBadges,
  findLesson,
  getModuleProgress,
  getNextLesson,
  getNextLessonAfter,
  getOverallProgress,
  getPreviousLessonBefore,
} from './academy';

function done(lessonId: string, score = 100): LessonProgress {
  return {
    id: `progress-${lessonId}`,
    lessonId,
    completed: true,
    progress: 100,
    score,
    attempts: 1,
    completedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('Academy — progression avec l’entraînement illimité', () => {
  it('compte les leçons générées terminées dans la progression globale', () => {
    const progress: Record<string, LessonProgress> = {
      [LESSONS_META[0].id]: done(LESSONS_META[0].id, 80),
      'inf-0001': done('inf-0001', 100),
      'inf-0002': done('inf-0002', 60),
    };
    const overall = getOverallProgress(progress);
    expect(overall.completed).toBe(3);
    expect(overall.total).toBe(TOTAL_LESSONS + INFINITE_LESSON_COUNT);
    expect(completedLessonIds(progress)).toEqual([LESSONS_META[0].id, 'inf-0001', 'inf-0002']);
    expect(overall.averageScore).toBe(80);

    // Le total grandit avec la bibliothèque chargée et avec les leçons très avancées.
    expect(getOverallProgress(progress, 2400).total).toBe(TOTAL_LESSONS + 2400);
    // Une leçon très avancée déjà terminée fait grandir le total au-delà de la bibliothèque chargée.
    const far = { 'inf-5000': done('inf-5000') };
    expect(getOverallProgress(far).total).toBe(TOTAL_LESSONS + 5000);
    expect(getOverallProgress(far, INFINITE_LESSON_COUNT).completed).toBe(1);
    expect(getOverallProgress({ 'inf-1500': done('inf-1500') }, 1200).total).toBe(TOTAL_LESSONS + 1500);
    expect(getOverallProgress(far, 2400).total).toBe(TOTAL_LESSONS + 5000);
  });

  it('donne la priorité au parcours guidé, puis enchaîne sur les leçons générées', () => {
    const fresh = getNextLesson({});
    expect(fresh?.id).toBe(LESSONS_META[0].id);

    const curatedDone: Record<string, LessonProgress> = {};
    for (const lesson of LESSONS_META) curatedDone[lesson.id] = done(lesson.id);
    expect(getNextLesson(curatedDone)?.id).toBe('inf-0001');

    const withFirstInfinite = { ...curatedDone, 'inf-0001': done('inf-0001') };
    expect(getNextLesson(withFirstInfinite)?.id).toBe('inf-0002');

    // Au-delà de la bibliothèque de base, la prochaine leçon continue sans plafond.
    const firstThousand: Record<string, LessonProgress> = { ...curatedDone };
    for (let ordinal = 1; ordinal <= INFINITE_LESSON_COUNT; ordinal += 1) {
      firstThousand[infiniteLessonId(ordinal)] = done(infiniteLessonId(ordinal));
    }
    expect(getNextLesson(firstThousand)?.id).toBe('inf-1001');
    expect(getNextLesson({ ...firstThousand, 'inf-1001': done('inf-1001') })?.id).toBe('inf-1002');

    const last = LESSONS_META[LESSONS_META.length - 1];
    expect(getNextLessonAfter(last.id)?.id).toBe('inf-0001');
    expect(getNextLessonAfter('inf-0001')?.id).toBe('inf-0002');
    expect(getNextLessonAfter('inf-2499')?.id).toBe('inf-2500');
    expect(getNextLessonAfter('inconnue')).toBeNull();

    expect(getPreviousLessonBefore('inf-0001')?.id).toBe(last.id);
    expect(getPreviousLessonBefore('inf-0002')?.id).toBe('inf-0001');
    expect(getPreviousLessonBefore(LESSONS_META[1].id)?.id).toBe(LESSONS_META[0].id);
    expect(getPreviousLessonBefore(LESSONS_META[0].id)).toBeNull();
  });

  it('résout les leçons générées et calcule la progression de l’unité illimitée', () => {
    const progress = { 'inf-0001': done('inf-0001'), 'inf-0003': done('inf-0003') };
    const stats = getModuleProgress(INFINITE_MODULE_ID, progress);
    expect(stats.total).toBe(INFINITE_LESSON_COUNT);
    expect(stats.completed).toBe(2);
    expect(getModuleProgress(INFINITE_MODULE_ID, progress, 1200).total).toBe(1200);

    const meta = findLesson('inf-0003');
    expect(meta?.id).toBe(infiniteLessonId(3));
    expect(meta?.title.length).toBeGreaterThan(10);
    expect(findLesson('inconnue')).toBeUndefined();
  });

  it('garde le badge « Parcours terminé » réservé aux 150 leçons guidées', () => {
    const onlyInfinite: Record<string, LessonProgress> = { 'inf-0001': done('inf-0001') };
    const before = computeBadges(onlyInfinite).find((badge) => badge.definition.id === 'graduate');
    expect(before?.earned).toBe(false);

    const curatedDone: Record<string, LessonProgress> = {};
    for (const lesson of LESSONS_META) curatedDone[lesson.id] = done(lesson.id);
    const after = computeBadges(curatedDone).find((badge) => badge.definition.id === 'graduate');
    expect(after?.earned).toBe(true);
  });
});
