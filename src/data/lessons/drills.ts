import type { Lesson, QuizQuestion } from '../../types';
import { lesson } from './builders';
import { CALCULS_DRILLS } from './drills/calculs';
import { MARCHES_DRILLS } from './drills/marches';
import { STRATEGIE_DRILLS } from './drills/strategie';

const DRILL_BUILDERS = {
  ...CALCULS_DRILLS,
  ...MARCHES_DRILLS,
  ...STRATEGIE_DRILLS,
} as const;

export type DrillKind = keyof typeof DRILL_BUILDERS;

/**
 * Phrase d'accroche propre à chaque unité : l'atelier chiffré est replacé dans
 * le thème étudié (psychologie, ETF, sécurité…) pour éviter un texte générique.
 */
const MODULE_DRILL_NOTES: Record<string, string> = {
  psychology: 'En psychologie du trader, chiffrer une perte aide à la regarder froidement plutôt que de céder à la panique.',
  fundamental: 'En analyse fondamentale, ces calculs relient le cours d’une action à ses bénéfices et à ses dividendes.',
  patterns: 'En analyse chartiste, un signal ne vaut que si le risque et l’objectif sont mesurés avant l’entrée.',
  indicators: 'Les indicateurs techniques se testent avec des chiffres : espérance, résultat net et progression du capital.',
  'risk-advanced': 'En gestion avancée du risque, la taille de position et le drawdown décident de la survie du compte.',
  orders: 'À l’exécution, le prix obtenu et les frais transforment un bon plan en résultat concret.',
  strategies: 'Une stratégie se juge sur son espérance et sur la discipline de son plan, pas sur un trade isolé.',
  'stocks-deep': 'Pour analyser une action, on croise valorisation (PER), dividende et réinvestissement des bénéfices.',
  'crypto-deep': 'Dans les cryptomonnaies, convertis toujours en devise de référence et mesure les baisses extrêmes.',
  'forex-macro': 'En Forex, les devises, les taux et la composition des rendements se calculent avec rigueur.',
  'commodities-deep': 'Les matières premières sont cycliques : mesure le drawdown, le temps et le rapport risque/rendement.',
  'etf-passive': 'En gestion passive, les frais, la composition dans le temps et la devise de référence pèsent sur le résultat.',
  'stats-journal': 'Le journal transforme les trades en statistiques : espérance, résultat net et drawdown maximal.',
  'costs-tax': 'Frais et fiscalité rognent la performance : leur impact se chiffre avant de conclure.',
  algo: 'Un algorithme se valide par les chiffres : recul historique, coûts, espérance et drawdown avant tout déploiement.',
  security: 'Face aux offres trop belles, calcule le rendement promis, les frais et la perte possible.',
  'case-studies': 'Les études de cas rappellent que les mécanismes de bulle et de fraude se mesurent aussi en chiffres.',
  'math-trading': 'En mathématiques du trading, espérance, rendement composé et prix moyen éclairent les décisions.',
  'regulation-ethics': 'Un cadre régulé protège l’épargnant : coûts, conflits d’intérêts et pertes maximales se vérifient.',
  'review-1': 'Révision des fondamentaux : dimensionnement, frais et résultat net.',
  'review-2': 'Révision des graphiques et du risque : ratio, drawdown et taille de position.',
  'review-3': 'Révision de la psychologie et des stratégies : espérance, prix moyen et investissement programmé.',
  'review-4': 'Révision actions, devises et ETF : PER, conversion et rendement du dividende.',
  'review-5': 'Révision coûts, journal et sécurité : frais, espérance et drawdown.',
  mastery: 'Défi final : mobilise DCA, dimensionnement et espérance pour terminer le parcours.',
};

/** Fait tourner l'ordre des options selon la graine : la bonne réponse ne reste pas toujours au même rang. */
function rotateOptions(question: QuizQuestion, seed: number): QuizQuestion {
  if (question.options.length < 2) return question;
  const shift = Math.abs(seed) % question.options.length;
  if (shift === 0) return question;
  return {
    ...question,
    options: [...question.options.slice(-shift), ...question.options.slice(0, -shift)],
  };
}

/**
 * Crée un atelier chiffré déterministe : mêmes titres, mêmes nombres et même
 * correction à chaque chargement, pour des exercices pratiques toujours cohérents.
 * L'accroche est contextualisée par unité et l'ordre des réponses varie avec la graine.
 */
export function createDrill(
  kind: DrillKind,
  opts: { id: string; moduleId: string; title: string; seed: number; shortDescription?: string },
): Lesson {
  const body = DRILL_BUILDERS[kind](opts.seed);
  const note = MODULE_DRILL_NOTES[opts.moduleId];
  const quiz = body.quiz.map((question, index) => rotateOptions(question, opts.seed + index * 3));
  return lesson({
    id: opts.id,
    moduleId: opts.moduleId,
    title: opts.title,
    shortDescription: opts.shortDescription ?? `Atelier chiffré pour mettre en pratique : ${opts.title}.`,
    durationMinutes: 4,
    ...body,
    intro: note ? `${note} ${body.intro}` : body.intro,
    quiz,
  });
}
