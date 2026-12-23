import type { BadgeDefinition, CourseModule, Lesson } from '../types';
import { MODULE_1_LESSONS } from './lessons/module1';
import { MODULE_2_LESSONS } from './lessons/module2';
import { MODULE_3_LESSONS } from './lessons/module3';
import { MODULE_4_LESSONS } from './lessons/module4';
import { MODULE_5_LESSONS } from './lessons/module5';
import { CURRICULUM_1_MODULES, CURRICULUM_1_LESSONS } from './lessons/curriculum1';
import { CURRICULUM_2_MODULES, CURRICULUM_2_LESSONS } from './lessons/curriculum2';
import { CURRICULUM_3_MODULES, CURRICULUM_3_LESSONS } from './lessons/curriculum3';
import { CURRICULUM_4_MODULES, CURRICULUM_4_LESSONS } from './lessons/curriculum4';
import { CURRICULUM_5_MODULES, CURRICULUM_5_LESSONS } from './lessons/curriculum5';
import { CURRICULUM_6_MODULES, CURRICULUM_6_LESSONS } from './lessons/curriculum6';
import { CURRICULUM_7_MODULES, CURRICULUM_7_LESSONS } from './lessons/curriculum7';
import { CURRICULUM_8_MODULES, CURRICULUM_8_LESSONS } from './lessons/curriculum8';
import { CURRICULUM_9_MODULES, CURRICULUM_9_LESSONS } from './lessons/curriculum9';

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
  ...CURRICULUM_1_MODULES,
  ...CURRICULUM_2_MODULES,
  ...CURRICULUM_3_MODULES,
  ...CURRICULUM_4_MODULES,
  ...CURRICULUM_5_MODULES,
  ...CURRICULUM_6_MODULES,
  ...CURRICULUM_7_MODULES,
  ...CURRICULUM_8_MODULES,
  ...CURRICULUM_9_MODULES,
];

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
const moduleDone = (completed: string[], moduleId: string) => {
  const ids = moduleLessons(moduleId);
  return ids.length > 0 && ids.every((id) => completed.includes(id));
};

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
    earned: (completed) => moduleDone(completed, 'markets'),
  },
  {
    id: 'order-master',
    title: 'Les ordres compris',
    description: 'Terminer le module Les bases du trading.',
    icon: 'scales',
    earned: (completed) => moduleDone(completed, 'basics'),
  },
  {
    id: 'chart-reader',
    title: 'Lecteur de graphiques',
    description: 'Terminer le module Comprendre les graphiques.',
    icon: 'candles',
    earned: (completed) => moduleDone(completed, 'charts'),
  },
  {
    id: 'risk-keeper',
    title: 'Gestionnaire prudent',
    description: 'Terminer le module Gestion du risque.',
    icon: 'shield',
    earned: (completed) => moduleDone(completed, 'risk'),
  },
  {
    id: 'practitioner',
    title: 'Praticien',
    description: 'Terminer le module Pratique.',
    icon: 'scales',
    earned: (completed) => moduleDone(completed, 'practice'),
  },
  {
    id: 'clear-mind',
    title: 'Sang-froid',
    description: 'Terminer le module Psychologie du trader.',
    icon: 'shield',
    earned: (completed) => moduleDone(completed, 'psychology'),
  },
  {
    id: 'analyst',
    title: 'Analyste fondamental',
    description: 'Terminer le module Analyse fondamentale.',
    icon: 'compass',
    earned: (completed) => moduleDone(completed, 'fundamental'),
  },
  {
    id: 'pattern-reader',
    title: 'Lecteur de figures',
    description: 'Terminer le module Figures chartistes.',
    icon: 'candles',
    earned: (completed) => moduleDone(completed, 'patterns'),
  },
  {
    id: 'indicator-tech',
    title: 'Technicien',
    description: 'Terminer le module Indicateurs techniques.',
    icon: 'candles',
    earned: (completed) => moduleDone(completed, 'indicators'),
  },
  {
    id: 'capital-guardian',
    title: 'Gardien du capital',
    description: 'Terminer le module Risque avancé.',
    icon: 'shield',
    earned: (completed) => moduleDone(completed, 'risk-advanced'),
  },
  {
    id: 'strategist',
    title: 'Stratège',
    description: 'Terminer le module Stratégies de trading.',
    icon: 'scales',
    earned: (completed) => moduleDone(completed, 'strategies'),
  },
  {
    id: 'crypto-explorer',
    title: 'Explorateur crypto',
    description: 'Terminer le module Crypto et DeFi.',
    icon: 'compass',
    earned: (completed) => moduleDone(completed, 'crypto-deep'),
  },
  {
    id: 'passive-investor',
    title: 'Investisseur passif',
    description: 'Terminer le module ETF et gestion passive.',
    icon: 'seedling',
    earned: (completed) => moduleDone(completed, 'etf-passive'),
  },
  {
    id: 'vigilant',
    title: 'Vigilant',
    description: 'Terminer le module Sécurité et arnaques.',
    icon: 'shield',
    earned: (completed) => moduleDone(completed, 'security'),
  },
  {
    id: 'foundations',
    title: 'Fondations',
    description: 'Terminer 25 leçons.',
    icon: 'seedling',
    earned: (completed) => completed.length >= 25,
  },
  {
    id: 'technician-50',
    title: 'Technicien confirmé',
    description: 'Terminer 50 leçons.',
    icon: 'candles',
    earned: (completed) => completed.length >= 50,
  },
  {
    id: 'strategist-75',
    title: 'Stratège aguerri',
    description: 'Terminer 75 leçons.',
    icon: 'compass',
    earned: (completed) => completed.length >= 75,
  },
  {
    id: 'veteran-100',
    title: 'Vétéran des marchés',
    description: 'Terminer 100 leçons.',
    icon: 'shield',
    earned: (completed) => completed.length >= 100,
  },
  {
    id: 'graduate',
    title: 'Parcours terminé',
    description: `Terminer les ${TOTAL_LESSONS} leçons du parcours complet.`,
    icon: 'trophy',
    earned: (completed) => completed.length >= TOTAL_LESSONS,
  },
];
