import type { Lesson } from '../types';
import { MODULE_1_LESSONS } from './lessons/module1';
import { MODULE_2_LESSONS } from './lessons/module2';
import { MODULE_3_LESSONS } from './lessons/module3';
import { MODULE_4_LESSONS } from './lessons/module4';
import { MODULE_5_LESSONS } from './lessons/module5';
import { CURRICULUM_1_LESSONS } from './lessons/curriculum1';
import { CURRICULUM_2_LESSONS } from './lessons/curriculum2';
import { CURRICULUM_3_LESSONS } from './lessons/curriculum3';
import { CURRICULUM_4_LESSONS } from './lessons/curriculum4';
import { CURRICULUM_5_LESSONS } from './lessons/curriculum5';
import { CURRICULUM_6_LESSONS } from './lessons/curriculum6';
import { CURRICULUM_7_LESSONS } from './lessons/curriculum7';
import { CURRICULUM_8_LESSONS } from './lessons/curriculum8';
import { CURRICULUM_9_LESSONS } from './lessons/curriculum9';
import { COURSE_BADGES, COURSE_MODULES, TOTAL_LESSONS } from './courseMeta';
import { INFINITE_MODULE, buildInfiniteLesson, parseInfiniteLessonId } from './lessons/infinite';

// Les modules et badges viennent des métadonnées légères (courseMeta.ts) ;
// ce fichier ajoute le contenu complet des leçons, chargé uniquement par Academy/LessonDetail/Coach.
export { COURSE_BADGES, COURSE_MODULES, TOTAL_LESSONS };

export const LESSONS: Lesson[] = [
  ...MODULE_1_LESSONS,
  ...MODULE_2_LESSONS,
  ...MODULE_3_LESSONS,
  ...MODULE_4_LESSONS,
  ...MODULE_5_LESSONS,
  ...CURRICULUM_1_LESSONS,
  ...CURRICULUM_2_LESSONS,
  ...CURRICULUM_3_LESSONS,
  ...CURRICULUM_4_LESSONS,
  ...CURRICULUM_5_LESSONS,
  ...CURRICULUM_6_LESSONS,
  ...CURRICULUM_7_LESSONS,
  ...CURRICULUM_8_LESSONS,
  ...CURRICULUM_9_LESSONS,
];

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(LESSONS.map((lesson) => [lesson.id, lesson]));

export function getLesson(lessonId: string): Lesson | undefined {
  const core = LESSON_MAP[lessonId];
  if (core) return core;
  // Leçons de l'entraînement illimité : générées à la demande, sans limite de nombre.
  const ordinal = parseInfiniteLessonId(lessonId);
  return ordinal === null ? undefined : buildInfiniteLesson(ordinal);
}


export function getModuleLessons(moduleId: string): Lesson[] {
  return LESSONS.filter((lesson) => lesson.moduleId === moduleId);
}

export function getModule(moduleId: string) {
  if (moduleId === INFINITE_MODULE.id) return INFINITE_MODULE;
  return COURSE_MODULES.find((module) => module.id === moduleId);
}
