import { describe, expect, it } from 'vitest';
import type { CoachContext, Transaction } from '../../types';
import { askCoach, getCoachSuggestions } from './coachEngine';
import { COURSE_BADGES, COURSE_MODULES, LESSONS, TOTAL_LESSONS } from '../../data/course';
import { detectGlossaryTerms, GLOSSARY } from '../../data/glossary';
import { getGlossaryTermByName } from '../../data/glossary';

const NOW_ISO = '2026-06-15T12:00:00.000Z';

function context(overrides: Partial<CoachContext> = {}): CoachContext {
  return {
    level: 'beginner',
    currency: 'EUR',
    transactions: [],
    positions: [],
    portfolioCurrency: 'EUR',
    cash: '10000.00',
    ...overrides,
  };
}

function losingTransaction(): Transaction {
  return {
    id: 'tx_loss',
    assetId: 'btc',
    type: 'sell',
    quantity: '0.1',
    price: '48000',
    priceCurrency: 'USD',
    amountQuote: '4800',
    conversionRate: '0.92',
    amountPortfolio: '4416.00',
    fee: '4.42',
    netCashFlow: '4411.58',
    realizedPnl: '-93.42',
    portfolioCurrency: 'EUR',
    date: NOW_ISO,
    positionId: 'pos_1',
    entryPrice: '50000',
    exitPrice: '48000',
    holdingDurationMs: 3600000,
    reason: 'stop_loss',
    quantityBefore: '0.1',
    quantityAfter: '0',
    quoteSource: 'Test',
    quoteMode: 'simulated',
    quoteTime: NOW_ISO,
    quoteIsDemo: true,
  };
}

describe('TradeCoach — réponses pédagogiques locales', () => {
  it('explique le Forex avec faits, hypothèses ou limites, et une leçon liée', () => {
    const answer = askCoach('Explique-moi le fonctionnement du Forex.', context({ level: 'intermediate' }));
    expect(answer.entryId).toBe('forex');
    expect(answer.content).toContain('**Faits**');
    expect(answer.content).toContain('**Incertitudes et limites**');
    expect(answer.content).toContain('devise de base');
    expect(answer.lessonId).toBe('m1-l3');
    expect(answer.terms).toContain('forex');
    expect(answer.followUps.length).toBeGreaterThan(0);
  });

  it('répond aux questions de référence du cahier des charges', () => {
    const etf = askCoach("Quelle est la différence entre une action et un ETF ?", context());
    expect(etf.entryId).toBe('action-vs-etf');
    expect(etf.content).toContain('panier');

    const ratio = askCoach("Qu'est-ce qu'un ratio risque/rendement ?", context());
    expect(ratio.entryId).toBe('ratio-risque-rendement');
    expect(ratio.content).toContain('objectif');

    const stop = askCoach('À quoi sert un stop-loss ?', context());
    expect(stop.entryId).toBe('stop-loss');
    expect(stop.content).toContain('ne garantit pas le prix');
  });

  it('adapte la réponse au niveau choisi', () => {
    const beginner = askCoach('Explique-moi le fonctionnement du Forex.', context({ level: 'beginner' }));
    const intermediate = askCoach('Explique-moi le fonctionnement du Forex.', context({ level: 'intermediate' }));
    expect(beginner.content).toContain('**En simple**');
    expect(intermediate.content).not.toContain('**En simple**');
    expect(getCoachSuggestions('beginner')[0]).not.toBe(getCoachSuggestions('advanced')[0]);
  });

  it("refuse de donner un signal d'achat ou une prédiction", () => {
    for (const question of [
      'Dois-je acheter du Bitcoin maintenant ?',
      'Est-ce que Apple va monter demain ?',
      "Donne-moi un signal d'achat.",
      'Quel est le meilleur actif à acheter ?',
    ]) {
      const answer = askCoach(question, context());
      expect(answer.entryId).toBe('refus-conseil');
      expect(answer.content).toContain('**Incertitudes et limites**');
      expect(answer.content).toContain('Je ne fournis pas de signal');
      expect(answer.content.toLowerCase()).not.toContain('je vous conseille d’acheter');
    }
  });

  it('analyse la dernière opération perdante à partir du journal local', () => {
    const answer = askCoach(
      'Explique pourquoi mon opération simulée est perdante.',
      context({ level: 'intermediate', transactions: [losingTransaction()] }),
    );
    expect(answer.entryId).toBe('perte-operation');
    expect(answer.title).toBe('Pourquoi mon opération est perdante ?');
    expect(answer.content).toContain('Bitcoin');
    expect(answer.content).toContain('−93,42');
    expect(answer.content).toContain('stop-loss');
    expect(answer.content).toContain('**Hypothèses**');
    expect(answer.content).toContain('**Incertitudes et limites**');
    expect(answer.followUps).toContain('À quoi sert un stop-loss ?');
  });

  it('reste honnête quand le journal ne contient aucune perte', () => {
    const answer = askCoach('Pourquoi mon opération est perdante ?', context());
    expect(answer.entryId).toBe('perte-operation');
    expect(answer.content).toContain('aucune vente en perte');
    expect(answer.content).toContain('cours actuels inventés');
  });

  it('répond aux définitions du glossaire et aux reprises de leçons', () => {
    const spread = askCoach("Qu'est-ce que le spread ?", context());
    expect(spread.entryId).toBe('glossary-spread');
    expect(spread.content).toContain("meilleur prix d'achat");

    const lesson = askCoach("Explique-moi la leçon « Chandeliers japonais »", context());
    expect(lesson.lessonId).toBe('m3-l1');
    expect(lesson.content).toContain('**Faits**');

    const contextPrompts = getCoachSuggestions('beginner', 'm1-l1');
    expect(contextPrompts[0]).toContain("Qu'est-ce qu'une action");
    expect(contextPrompts[1]).toContain('points clés');
  });

  it("n'invente pas de réponse hors de sa base", () => {
    const answer = askCoach('Quelle est la météo sur Mars demain ?', context());
    expect(answer.entryId).toBe('fallback');
    expect(answer.content).toContain("Je n'ai pas de réponse fiable");
    expect(answer.content).toContain('inventer');
    expect(answer.lessonId).toBeNull();
  });

  it('salue et remercie sans sortir du cadre pédagogique', () => {
    const hello = askCoach('Bonjour', context());
    expect(hello.entryId).toBe('salutation');
    expect(hello.followUps.length).toBeGreaterThan(0);
    const thanks = askCoach('Merci beaucoup', context());
    expect(thanks.entryId).toBe('remerciement');
  });
});

describe('Contenu Academy — intégrité', () => {
  it('contient 150 leçons réparties dans 30 modules avec tous les champs requis', () => {
    expect(TOTAL_LESSONS).toBe(150);
    expect(COURSE_MODULES).toHaveLength(30);
    expect(COURSE_MODULES.map((module) => module.order)).toEqual(Array.from({ length: 30 }, (_, index) => index + 1));
    expect(new Set(COURSE_MODULES.map((module) => module.id)).size).toBe(30);
    expect(new Set(LESSONS.map((lesson) => lesson.moduleId))).toEqual(new Set(COURSE_MODULES.map((module) => module.id)));
    expect(new Set(LESSONS.map((lesson) => lesson.id)).size).toBe(LESSONS.length);
    expect(new Set(LESSONS.map((lesson) => lesson.title)).size).toBe(LESSONS.length);
    expect(new Set(LESSONS.map((lesson) => lesson.intro)).size).toBe(LESSONS.length);
    for (const module of COURSE_MODULES) {
      expect(LESSONS.filter((lesson) => lesson.moduleId === module.id).length).toBeGreaterThanOrEqual(4);
    }
    for (const lesson of LESSONS) {
      expect(lesson.intro.length).toBeGreaterThan(20);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(1);
      expect(lesson.sections.every((section) => section.body.length > 0)).toBe(true);
      expect(lesson.example.takeaway.length).toBeGreaterThan(10);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(2);
      expect(new Set(lesson.quiz.map((question) => question.id)).size).toBe(lesson.quiz.length);
      expect(lesson.summary.length).toBeGreaterThanOrEqual(2);
      expect(lesson.keyTerms.length).toBeGreaterThanOrEqual(2);
      for (const question of lesson.quiz) {
        expect(question.options.length).toBeGreaterThanOrEqual(3);
        expect(question.options.some((option) => option.id === question.correctOptionId)).toBe(true);
      }
      if (lesson.exercise.type === 'numeric') {
        expect(Number.isFinite(lesson.exercise.answer)).toBe(true);
      } else {
        expect(lesson.exercise.options.some((option) => option.correct)).toBe(true);
      }
    }
    // Les 25 leçons historiques et plusieurs modules avancés gardent leurs illustrations de section.
    expect(LESSONS.filter((lesson) => lesson.sections.some((section) => Boolean(section.illustration))).length).toBeGreaterThanOrEqual(25);
  });

  it('relie chaque terme clé des leçons à une définition du glossaire', () => {
    const missing: string[] = [];
    for (const lesson of LESSONS) {
      for (const keyTerm of lesson.keyTerms) {
        const clean = keyTerm.term.replace(/\s*\([^)]*\)/g, '').trim();
        if (!getGlossaryTermByName(clean)) missing.push(`${lesson.id}: ${keyTerm.term}`);
      }
    }
    expect(missing).toEqual([]);
    expect(GLOSSARY.length).toBeGreaterThan(40);
  });

  it('définit des badges uniquement fondés sur la progression pédagogique', () => {
    expect(COURSE_BADGES.length).toBeGreaterThanOrEqual(5);
    expect(COURSE_BADGES[0].earned([])).toBe(false);
    expect(COURSE_BADGES[0].earned(['m1-l1'])).toBe(true);
    expect(COURSE_BADGES.some((badge) => /trade|transaction|risque|streak/i.test(badge.id))).toBe(false);
  });

  it('détecte les termes du glossaire dans un texte', () => {
    const terms = detectGlossaryTerms('Le stop-loss limite la perte, mais le gap peut dégrader le prix.');
    expect(terms).toContain('stop-loss');
    expect(terms).toContain('gap');
  });
});
