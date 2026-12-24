import { describe, expect, it } from 'vitest';
import {
  COURSE_BADGES as FULL_BADGES,
  COURSE_MODULES as FULL_MODULES,
  LESSONS,
  TOTAL_LESSONS as FULL_TOTAL_LESSONS,
} from '../data/course';
import {
  COURSE_BADGES,
  COURSE_MODULES,
  LESSON_IDS_BY_MODULE,
  LESSONS_META,
  TOTAL_LESSONS,
} from '../data/courseMeta';

interface LessonFields {
  id: string;
  moduleId: string;
  title: string;
  shortDescription: string;
  durationMinutes: number;
}
interface BadgeFields {
  id: string;
  title: string;
  description: string;
  icon: string;
}
const pickLesson = ({ id, moduleId, title, shortDescription, durationMinutes }: LessonFields): LessonFields => ({
  id,
  moduleId,
  title,
  shortDescription,
  durationMinutes,
});
const pickBadge = ({ id, title, description, icon }: BadgeFields): BadgeFields => ({ id, title, description, icon });
const earnedIds = (badges: typeof COURSE_BADGES, completed: string[]) =>
  badges.filter((badge) => badge.earned(completed)).map((badge) => badge.id);

describe('métadonnées du parcours (courseMeta)', () => {
  it('reste synchronisé avec les leçons et modules complets', () => {
    expect(TOTAL_LESSONS).toBe(FULL_TOTAL_LESSONS);
    expect(LESSONS_META.map(pickLesson)).toEqual(LESSONS.map(pickLesson));
    expect(COURSE_MODULES).toEqual(FULL_MODULES);
    expect(COURSE_BADGES.map(pickBadge)).toEqual(FULL_BADGES.map(pickBadge));

    const idsByModule: Record<string, string[]> = {};
    for (const lesson of LESSONS) (idsByModule[lesson.moduleId] ??= []).push(lesson.id);
    expect(LESSON_IDS_BY_MODULE).toEqual(idsByModule);
  });

  it('attribue exactement les mêmes badges que le calcul de référence', () => {
    const all = LESSONS.map((lesson) => lesson.id);
    const first25 = all.slice(0, 25);
    const firstModule = LESSON_IDS_BY_MODULE[LESSONS[0].moduleId] ?? [];
    const firstModulePrefix = firstModule.slice(0, -1);
    for (const completed of [[], all.slice(0, 1), first25, firstModulePrefix, firstModule, all]) {
      expect(earnedIds(COURSE_BADGES, completed)).toEqual(earnedIds(FULL_BADGES, completed));
    }
  });
});
