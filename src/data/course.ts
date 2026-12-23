import type { BadgeDefinition, CourseModule, Lesson } from '../types';
import { MODULE_1_LESSONS } from './lessons/module1';
import { MODULE_2_LESSONS } from './lessons/module2';
import { MODULE_3_LESSONS } from './lessons/module3';
import { MODULE_4_LESSONS } from './lessons/module4';
import { MODULE_5_LESSONS } from './lessons/module5';

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'markets',
    order: 1,
    title: 'Comprendre les marchés',
    shortTitle: 'Marchés',
    description: 'Actions, cryptomonnaies, Forex, indices et matières premières : qui est quoi ?',
    illustration: 'shares',
  },
  {
    id: 'basics',
    order: 2,
    title: 'Les bases du trading',
    shortTitle: 'Bases',
    description: 'Achat, vente, prix d’entrée et de sortie, ordres au marché et limites, volatilité.',
    illustration: 'market-order',
  },
  {
    id: 'charts',
    order: 3,
    title: 'Comprendre les graphiques',
    shortTitle: 'Graphiques',
    description: 'Chandeliers, supports et résistances, tendances, volumes et indicateurs.',
    illustration: 'candlesticks',
  },
  {
    id: 'risk',
    order: 4,
    title: 'Gestion du risque',
    shortTitle: 'Risque',
    description: 'Capital, risque par opération, stop-loss, diversification et dangers du levier.',
    illustration: 'risk-reward',
  },
  {
    id: 'practice',
    order: 5,
    title: 'Pratique',
    shortTitle: 'Pratique',
    description: 'Exercices interactifs, situations fictives, QCM et études de cas chiffrées.',
    illustration: 'journal',
  },
];

export const LESSONS: Lesson[] = [
  ...MODULE_1_LESSONS,
  ...MODULE_2_LESSONS,
  ...MODULE_3_LESSONS,
  ...MODULE_4_LESSONS,
  ...MODULE_5_LESSONS,
];

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(LESSONS.map((lesson) => [lesson.id, lesson]));

export function getLesson(lessonId: string): Lesson | undefined {
  return LESSON_MAP[lessonId];
}

export function getModuleLessons(moduleId: string): Lesson[] {
  return LESSONS.filter((lesson) => lesson.moduleId === moduleId);
}

export function getModule(moduleId: string): CourseModule | undefined {
  return COURSE_MODULES.find((module) => module.id === moduleId);
}

export const TOTAL_LESSONS = LESSONS.length;

const moduleLessons = (moduleId: string) => getModuleLessons(moduleId).map((lesson) => lesson.id);

export const COURSE_BADGES: BadgeDefinition[] = [
  {
    id: 'first-steps',
    title: 'Premiers pas',
    description: 'Terminer une première leçon.',
    icon: 'seedling',
    earned: (completed) => completed.length >= 1,
  },
  {
    id: 'market-explorer',
    title: 'Explorateur des marchés',
    description: 'Terminer le module Comprendre les marchés.',
    icon: 'compass',
    earned: (completed) => moduleLessons('markets').every((id) => completed.includes(id)),
  },
  {
    id: 'order-master',
    title: 'Les ordres compris',
    description: 'Terminer le module Les bases du trading.',
    icon: 'scales',
    earned: (completed) => moduleLessons('basics').every((id) => completed.includes(id)),
  },
  {
    id: 'chart-reader',
    title: 'Lecteur de graphiques',
    description: 'Terminer le module Comprendre les graphiques.',
    icon: 'candles',
    earned: (completed) => moduleLessons('charts').every((id) => completed.includes(id)),
  },
  {
    id: 'risk-keeper',
    title: 'Gestionnaire prudent',
    description: 'Terminer le module Gestion du risque.',
    icon: 'shield',
    earned: (completed) => moduleLessons('risk').every((id) => completed.includes(id)),
  },
  {
    id: 'practitioner',
    title: 'Praticien',
    description: 'Terminer le module Pratique.',
    icon: 'scales',
    earned: (completed) => moduleLessons('practice').every((id) => completed.includes(id)),
  },
  {
    id: 'graduate',
    title: 'Parcours terminé',
    description: 'Terminer les 25 leçons du parcours débutant.',
    icon: 'trophy',
    earned: (completed) => completed.length >= TOTAL_LESSONS,
  },
];
