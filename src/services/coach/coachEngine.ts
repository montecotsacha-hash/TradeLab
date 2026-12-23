import type { CoachAnswer, CoachContext, Lesson, TradingLevel } from '../../types';
import { ASSET_MAP } from '../../data/assets';
import { getLesson, LESSONS } from '../../data/course';
import { detectGlossaryTerms, getGlossaryTermById, getGlossaryTermByName, GLOSSARY } from '../../data/glossary';
import { D } from '../../domain/decimal';
import { formatDateMedium, formatMoney, formatPrice, formatQuantity, formatSignedMoney } from '../../domain/format';
import { normalizeText } from '../../utils/text';
import { KNOWLEDGE_ENTRIES, type CoachKnowledgeEntry } from './knowledge';

export const COACH_DISCLAIMER =
  "TradeCoach est un assistant pédagogique local. Il ne donne pas de conseil personnalisé, ne prédit pas les marchés et n'invente ni cours ni source.";

const LEVEL_SUGGESTIONS: Record<TradingLevel, string[]> = {
  beginner: [
    "Qu'est-ce qu'une action ?",
    'À quoi sert un stop-loss ?',
    "Quelle est la différence entre une action et un ETF ?",
    'Comment fonctionne le simulateur ?',
  ],
  intermediate: [
    'Explique-moi le fonctionnement du Forex.',
    "Qu'est-ce qu'un ratio risque/rendement ?",
    'Comment lire les chandeliers japonais ?',
    "Comment calculer la taille de ma position ?",
  ],
  advanced: [
    'Comment le levier peut-il amplifier les pertes ?',
    'Pourquoi mon opération simulée est perdante ?',
    'Comment interpréter le volume ?',
    "Qu'est-ce que le taux de réussite ?",
  ],
};

export function getCoachSuggestions(level: TradingLevel, lessonId?: string | null): string[] {
  if (lessonId) {
    const lesson = getLesson(lessonId);
    if (lesson) {
      const prompts = [
        `Explique-moi la leçon « ${lesson.title} »`,
        `Quels sont les points clés de la leçon « ${lesson.title} » ?`,
      ];
      for (const keyTerm of lesson.keyTerms.slice(0, 2)) {
        const clean = keyTerm.term.replace(/\s*\([^)]*\)/g, '').trim();
        prompts.push(`Qu'est-ce que ${clean} ?`);
      }
      return [...new Set(prompts)].slice(0, 4);
    }
  }
  return LEVEL_SUGGESTIONS[level];
}

function cleanTermForQuestion(term: string): string {
  return term.replace(/\s*\([^)]*\)/g, '').trim();
}

function buildGlossaryLookup() {
  return [...GLOSSARY].sort((a, b) => normalizeText(b.term).length - normalizeText(a.term).length);
}

function lessonForTerm(term: string): string | null {
  const normalized = normalizeText(cleanTermForQuestion(term));
  const lesson = LESSONS.find((item) =>
    item.keyTerms.some((keyTerm) => normalizeText(cleanTermForQuestion(keyTerm.term)) === normalized),
  );
  return lesson?.id ?? null;
}

interface StructuredParts {
  simple?: string;
  advanced?: string;
  facts: string[];
  example?: string;
  steps?: string[];
  hypotheses?: string[];
  uncertainties: string[];
}

function buildContent(level: TradingLevel, parts: StructuredParts): string {
  const lines: string[] = [];
  if (level === 'beginner' && parts.simple) {
    lines.push('**En simple**', parts.simple, '');
  }
  lines.push('**Faits**', ...parts.facts.map((fact) => `- ${fact}`), '');
  if (level === 'advanced' && parts.advanced) {
    lines.push('**Pour aller plus loin**', `- ${parts.advanced}`, '');
  }
  if (parts.example) {
    lines.push('**Exemple**', parts.example, '');
  }
  if (parts.steps && parts.steps.length > 0) {
    lines.push('**Étapes**', ...parts.steps.map((step, index) => `${index + 1}. ${step}`), '');
  }
  if (parts.hypotheses && parts.hypotheses.length > 0) {
    lines.push('**Hypothèses**', ...parts.hypotheses.map((item) => `- ${item}`), '');
  }
  lines.push('**Incertitudes et limites**', ...parts.uncertainties.map((item) => `- ${item}`));
  return lines.join('\n').trim();
}

function collectTerms(base: string[], content: string): string[] {
  const detected = detectGlossaryTerms(content);
  return [...new Set([...base, ...detected])].filter((id) => Boolean(getGlossaryTermById(id))).slice(0, 8);
}

function entryToAnswer(entry: CoachKnowledgeEntry, level: TradingLevel): CoachAnswer {
  const content = buildContent(level, {
    simple: entry.simple,
    advanced: entry.advanced,
    facts: entry.facts,
    example: entry.example,
    steps: entry.steps,
    hypotheses: entry.hypotheses,
    uncertainties: entry.uncertainties,
  });
  return {
    entryId: entry.id,
    title: entry.title,
    content,
    followUps: entry.followUps.slice(0, 4),
    terms: collectTerms(entry.termIds, content),
    lessonId: entry.lessonId ?? null,
  };
}

// ── Refus des demandes non pédagogiques ─────────────────────────────────────

const ADVICE_PATTERNS = [
  'dois je acheter',
  'dois je vendre',
  'faut il acheter',
  'faut il vendre',
  'acheter ou vendre',
  'vendre ou acheter',
  'est ce que je dois acheter',
  'est ce que je dois vendre',
  'que dois je acheter',
  'que dois je vendre',
  'donne moi un signal',
  'donne moi des signaux',
  'signal d achat',
  'signal de vente',
  'signaux d achat',
  'conseil d achat',
  'conseil de vente',
  'conseil d investissement',
  'conseils d investissement',
  'conseille moi',
  'recommande moi',
  'recommande moi un actif',
  'quel actif va monter',
  'quelle action va monter',
  'quelle crypto va monter',
  'sur quoi investir',
  'ou investir',
  'quel actif acheter',
  'quelle action acheter',
  'meilleur actif',
  'meilleur placement',
  'meilleure action',
  'acheter maintenant',
  'vendre maintenant',
  'va monter',
  'va baisser',
  'va t il monter',
  'va t elle monter',
  'va t il baisser',
  'predis',
  'predire',
  'prevision',
  'previsions',
  'cours de demain',
  'prix de demain',
  'prix futur',
  'combien va valoir',
  'peux tu me dire si',
  'peux tu me dire quand',
];

function isAdviceRequest(qNorm: string): boolean {
  return ADVICE_PATTERNS.some((pattern) => qNorm.includes(pattern));
}

function buildAdviceRefusal(level: TradingLevel): CoachAnswer {
  const content = buildContent(level, {
    simple:
      "En simple : je ne peux pas vous dire quoi acheter ou vendre, ni si un prix va monter. Je peux vous aider à réfléchir avec une méthode.",
    facts: [
      "Je ne fournis pas de signal d'achat ou de vente personnalisé, ni de prédiction de cours.",
      "Je ne connais pas votre situation financière, votre tolérance au risque ni votre horizon, et aucune méthode ne permet de prévoir un prix avec certitude.",
      "Je peux en revanche expliquer une notion, calculer un risque avec vous, ou analyser une opération simulée de votre journal.",
    ],
    steps: [
      "Définir votre hypothèse et le niveau de prix qui l'invaliderait.",
      "Calculer le risque en euros et la taille de position correspondante.",
      "Comparer le gain potentiel au risque, puis décider vous-même.",
    ],
    uncertainties: [
      "Les marchés sont incertains : toute opération peut aboutir à une perte, même avec une analyse solide.",
      "Les performances passées ne préjugent pas des performances futures.",
    ],
  });
  return {
    entryId: 'refus-conseil',
    title: 'Je ne peux pas donner de signal personnalisé',
    content,
    followUps: ["Qu'est-ce qu'un ratio risque/rendement ?", "À quoi sert un stop-loss ?", "Comment calculer la taille de ma position ?"],
    terms: collectTerms(['risque-par-operation', 'stop-loss', 'ratio-risque-rendement'], content),
    lessonId: null,
  };
}

// ── Analyse contextuelle des opérations ─────────────────────────────────────

const LOSS_TRIGGERS = ['perdante', 'perdant', 'pourquoi je perds', 'pourquoi je perds de l argent', 'ma derniere perte', 'perte sur mon operation'];
const WIN_TRIGGERS = ['gagnante', 'gagnant', 'pourquoi je gagne', 'mon operation est gagnante', 'gain sur mon operation'];

function isOutcomeQuestion(qNorm: string, kind: 'loss' | 'win'): boolean {
  const triggers = kind === 'loss' ? LOSS_TRIGGERS : WIN_TRIGGERS;
  const hasTrigger = triggers.some((trigger) => qNorm.includes(trigger));
  if (!hasTrigger) return false;
  const contextWord = ['operation', 'position', 'vente', 'achat', 'trade', 'simulee', 'simulation', 'journal'].some((word) =>
    qNorm.includes(word),
  );
  return contextWord;
}

function buildOutcomeAnswer(context: CoachContext, level: TradingLevel, kind: 'loss' | 'win'): CoachAnswer {
  const sells = [...context.transactions]
    .filter((transaction) => transaction.type === 'sell')
    .sort((a, b) => b.date.localeCompare(a.date));
  const target = sells.find((transaction) => (kind === 'loss' ? D(transaction.realizedPnl).lt(0) : D(transaction.realizedPnl).gt(0)));

  const title = kind === 'loss' ? 'Pourquoi mon opération est perdante ?' : 'Pourquoi mon opération est gagnante ?';
  const facts: string[] = [];
  const hypotheses: string[] = [];

  if (target) {
    const asset = ASSET_MAP[target.assetId];
    const name = asset?.name ?? target.assetId;
    const symbol = asset?.symbol ?? target.assetId;
    const precision = asset?.precision ?? 2;
    const currency = target.priceCurrency;
    const qtyText = formatQuantity(target.quantity, 8);
    const exitText = formatPrice(target.price, currency, precision);
    const entryText = target.entryPrice ? formatPrice(target.entryPrice, currency, precision) : 'non renseigné';
    const realizedText = formatSignedMoney(target.realizedPnl, target.portfolioCurrency);
    const feeText = formatMoney(target.fee, target.portfolioCurrency);
    const dateText = formatDateMedium(target.date);

    facts.push(
      `D'après votre journal local, votre dernière vente ${kind === 'loss' ? 'en perte' : 'en gain'} date du ${dateText} : ${qtyText} ${symbol} (${name}) vendu${Number(target.quantity) > 1 ? 's' : ''} à ${exitText}.`,
    );
    facts.push(`Prix moyen d'entrée de la position : ${entryText}. Résultat réalisé : ${realizedText}, après imputation des frais à la part vendue.`);
    facts.push(`Frais simulés de cette vente : ${feeText}. Le résultat affiché est net de ces frais et des frais d'achat imputés.`);
    if (target.reason === 'stop_loss') {
      facts.push('La sortie a été déclenchée automatiquement par le stop-loss simulé, au prix courant disponible à ce moment-là.');
    } else if (target.reason === 'take_profit') {
      facts.push('La sortie a été déclenchée automatiquement par le take-profit simulé, au prix courant disponible à ce moment-là.');
    }

    const exit = D(target.price);
    const entry = target.entryPrice ? D(target.entryPrice) : null;
    if (entry) {
      if (kind === 'loss' && exit.lt(entry)) {
        hypotheses.push("Le prix de sortie est inférieur au prix moyen d'entrée : la baisse du cours explique une grande partie de la perte.");
      } else if (kind === 'loss') {
        hypotheses.push("Le prix de sortie n'est pas inférieur au prix moyen d'entrée : la perte peut venir des frais, de la conversion de devise ou d'un coût de revient plus élevé.");
      } else if (kind === 'win' && exit.gt(entry)) {
        hypotheses.push("Le prix de sortie est supérieur au prix moyen d'entrée : la hausse du cours explique une grande partie du gain.");
      } else {
        hypotheses.push("Le gain peut venir d'un effet de change favorable ou d'un coût de revient inférieur au prix de sortie.");
      }
    }
    hypotheses.push(
      'Les frais simulés de 0,10 % par opération et un éventuel changement de taux de change peuvent modifier le résultat dans un sens ou dans l’autre.',
    );
    hypotheses.push(
      kind === 'loss'
        ? "Un stop-loss trop proche, une sortie précipitée ou une position trop grande peuvent transformer une fluctuation normale en perte réalisée."
        : "Un gain peut aussi venir de la chance : une décision impulsive peut réussir, une décision rigoureuse peut perdre.",
    );
  } else {
    facts.push(
      kind === 'loss'
        ? "Je ne trouve aucune vente en perte dans votre journal local pour le moment."
        : "Je ne trouve aucune vente en gain dans votre journal local pour le moment.",
    );
    facts.push(
      kind === 'loss'
        ? "Une perte est réalisée lorsque le produit net de la vente (après frais) est inférieur au coût de revient de la part vendue."
        : "Un gain est réalisé lorsque le produit net de la vente (après frais) est supérieur au coût de revient de la part vendue.",
    );
    facts.push("Je n'utilise pas de cours actuels inventés : mon analyse s'appuie uniquement sur les opérations enregistrées dans votre journal.");
    hypotheses.push(
      kind === 'loss'
        ? "Les causes fréquentes d'une perte sont une baisse du cours, des frais, un change défavorable, une position trop grande ou un stop déclenché trop tôt."
        : "Les causes fréquentes d'un gain sont une hausse du cours, un change favorable, une position adaptée au risque ou simplement la chance.",
    );
  }

  const content = buildContent(level, {
    simple:
      kind === 'loss'
        ? "En simple : regardons ensemble ce qui s'est passé sur cette opération, sans chercher à vous donner un conseil d'achat ou de vente."
        : "En simple : regardons ce qui a contribué à ce gain, sans en tirer de promesse pour la suite.",
    facts,
    steps: [
      kind === 'loss'
        ? 'Relisez la note de journal de cette opération : quelle était votre hypothèse et votre risque prévu ?'
        : 'Relisez la note de journal : le gain correspond-il au scénario prévu ou à un heureux hasard ?',
      "Comparez le prix de sortie au prix moyen d'entrée et vérifiez la part des frais.",
      kind === 'loss'
        ? "Vérifiez si le stop-loss a été respecté ou s'il a été déplacé pendant l'opération."
        : "Vérifiez si la taille de la position était cohérente avec le risque que vous acceptiez.",
      "Inscrivez ce que vous avez appris dans le journal avant de passer à l'opération suivante.",
    ],
    hypotheses,
    uncertainties: [
      "Je ne connais pas votre intention au moment de l'achat : sans note de journal, il est impossible de savoir si le plan a été respecté.",
      kind === 'loss'
        ? "Une perte ne signifie pas forcément que la décision était mauvaise : une décision correcte peut perdre. Une opération passée ne permet pas de prédire les suivantes."
        : "Un gain ne signifie pas forcément que la méthode est fiable : un échantillon court peut tromper. Une opération passée ne permet pas de prédire les suivantes.",
      "Je ne fournis pas de conseil personnalisé ni de recommandation d'achat ou de vente.",
    ],
  });

  return {
    entryId: kind === 'loss' ? 'perte-operation' : 'gain-operation',
    title,
    content,
    followUps:
      kind === 'loss'
        ? ["Comment calculer la taille d'une position ?", 'À quoi sert un stop-loss ?', "Comment analyser mon journal de trading ?"]
        : ["Qu'est-ce que le taux de réussite ?", "Qu'est-ce qu'un ratio risque/rendement ?", 'Comment analyser mon journal de trading ?'],
    terms: collectTerms(['resultat-realise', 'frais-simules', 'stop-loss', 'taille-de-position', 'conversion-de-devise'], content),
    lessonId: 'm5-l4',
  };
}

// ── Leçons, glossaire, salutations ──────────────────────────────────────────

function isLessonReview(qNorm: string): boolean {
  return ['lecon', 'resume', 'reprends', 'reprendre', 'points cles', 'reviser', 'revision'].some((word) => qNorm.includes(word));
}

function findMentionedLesson(qNorm: string): Lesson | null {
  const sorted = [...LESSONS].sort((a, b) => b.title.length - a.title.length);
  const normalizedQuestion = ` ${qNorm} `;
  return (
    sorted.find((lesson) => {
      const title = normalizeText(lesson.title);
      return title.length > 4 && normalizedQuestion.includes(` ${title} `);
    }) ?? null
  );
}

function lessonToAnswer(lesson: Lesson, level: TradingLevel): CoachAnswer {
  const termIds = lesson.keyTerms
    .map((keyTerm) => getGlossaryTermByName(cleanTermForQuestion(keyTerm.term))?.id ?? lessonForTerm(keyTerm.term))
    .filter((id): id is string => Boolean(id && getGlossaryTermById(id)));
  const content = buildContent(level, {
    simple: lesson.intro,
    facts: lesson.summary,
    example: `${lesson.example.title} — ${lesson.example.takeaway}`,
    steps: lesson.summary,
    uncertainties: [
      "Ceci est un résumé pédagogique : il ne constitue ni une prédiction ni un conseil personnalisé.",
      "Relisez la leçon complète, son exemple et son quiz pour ancrer les notions.",
    ],
  });
  const firstTerm = lesson.keyTerms[0]?.term ? cleanTermForQuestion(lesson.keyTerms[0].term) : null;
  const followUps = [
    ...(firstTerm ? [`Qu'est-ce que ${firstTerm} ?`] : []),
    ...lesson.quiz.slice(0, 1).map((question) => question.question),
    "Comment appliquer cette notion dans le simulateur ?",
  ];
  return {
    entryId: `lesson-${lesson.id}`,
    title: `Leçon : ${lesson.title}`,
    content,
    followUps: [...new Set(followUps)].slice(0, 4),
    terms: collectTerms(termIds, content),
    lessonId: lesson.id,
  };
}

function glossaryToAnswer(termId: string, level: TradingLevel): CoachAnswer | null {
  const entry = getGlossaryTermById(termId);
  if (!entry) return null;
  const content = buildContent(level, {
    facts: [entry.definition],
    example: undefined,
    uncertainties: [
      "Définition générale et pédagogique : elle ne constitue ni une prédiction ni un conseil personnalisé.",
      "Le sens peut varier légèrement selon le contexte ou le produit financier.",
    ],
  });
  return {
    entryId: `glossary-${entry.id}`,
    title: `Définition : ${entry.term}`,
    content,
    followUps: ["Peux-tu me donner un exemple concret ?", "Quelle leçon traite de cette notion ?"],
    terms: [entry.id],
    lessonId: lessonForTerm(entry.term),
  };
}

function findGlossaryMention(qNorm: string): string | null {
  const padded = ` ${qNorm} `;
  for (const entry of buildGlossaryLookup()) {
    const needle = normalizeText(entry.term);
    if (needle.length < 3) continue;
    if (padded.includes(` ${needle} `)) return entry.id;
  }
  return null;
}

function greetingAnswer(level: TradingLevel): CoachAnswer {
  const suggestions = LEVEL_SUGGESTIONS[level];
  return {
    entryId: 'salutation',
    title: 'Bonjour !',
    content: [
      "Bonjour ! Je suis TradeCoach, votre assistant pédagogique local.",
      "Je peux expliquer une notion vue dans Academy, détailler un calcul ou vous aider à relire une opération simulée de votre journal. Je ne donne pas de signaux d'achat ou de vente et je ne prédis pas les cours.",
      '',
      '**Exemples de questions**',
      ...suggestions.slice(0, 3).map((question) => `- ${question}`),
    ].join('\n'),
    followUps: suggestions.slice(0, 4),
    terms: [],
    lessonId: null,
  };
}

function thanksAnswer(level: TradingLevel): CoachAnswer {
  return {
    entryId: 'remerciement',
    title: 'Avec plaisir',
    content: [
      "Avec plaisir. Continuez à explorer les leçons et votre journal : c'est en relisant vos décisions que l'on progresse le plus.",
      '',
      '**Incertitudes et limites**',
      "- Je reste un outil pédagogique : aucune réponse ne constitue un conseil personnalisé.",
    ].join('\n'),
    followUps: getCoachSuggestions(level),
    terms: [],
    lessonId: null,
  };
}

function fallbackAnswer(level: TradingLevel): CoachAnswer {
  const suggestions = getCoachSuggestions(level);
  const content = buildContent(level, {
    simple:
      "En simple : cette question sort de ma base de connaissances locale. Je préfère vous le dire plutôt que d'inventer une réponse.",
    facts: [
      "Ma base couvre les marchés (actions, ETF, cryptomonnaies, Forex, indices, matières premières), les bases du trading, les graphiques, la gestion du risque et le fonctionnement de TradeLab.",
      "Je m'appuie sur des contenus pédagogiques locaux et sur votre journal local ; je n'appelle aucun service externe et je n'invente ni cours ni source.",
    ],
    uncertainties: [
      "Je n'ai pas de réponse fiable sur ce sujet dans ma base actuelle.",
      "Je ne fournis pas de prédiction, de signal d'achat ou de vente, ni de conseil personnalisé.",
    ],
  });
  return {
    entryId: 'fallback',
    title: "Je n'ai pas de réponse fiable sur ce sujet",
    content,
    followUps: suggestions.slice(0, 4),
    terms: [],
    lessonId: null,
  };
}

// ── Moteur principal ────────────────────────────────────────────────────────

function scoreEntry(qNorm: string, entry: CoachKnowledgeEntry): number {
  const padded = ` ${qNorm} `;
  let score = 0;
  for (const phrase of entry.phrases) {
    const needle = normalizeText(phrase);
    if (!needle) continue;
    if (padded.includes(` ${needle} `)) {
      score += 7 + needle.split(' ').length * 2;
    }
  }
  for (const keyword of entry.keywords) {
    const needle = normalizeText(keyword);
    if (!needle) continue;
    if (padded.includes(` ${needle} `)) score += 2;
  }
  return score;
}

function matchEntry(qNorm: string): CoachKnowledgeEntry | null {
  let best: CoachKnowledgeEntry | null = null;
  let bestScore = 0;
  for (const entry of KNOWLEDGE_ENTRIES) {
    const score = scoreEntry(qNorm, entry);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return bestScore > 0 ? best : null;
}

function matchGlossaryAnswer(qNorm: string, level: TradingLevel): CoachAnswer | null {
  const termId = findGlossaryMention(qNorm);
  if (!termId) return null;
  return glossaryToAnswer(termId, level);
}

function matchLessonReview(qNorm: string, level: TradingLevel): CoachAnswer | null {
  const lesson = findMentionedLesson(qNorm);
  if (!lesson) return null;
  return lessonToAnswer(lesson, level);
}

/** Répond à une question à partir de la base locale, du niveau et du journal. */
export function askCoach(question: string, context: CoachContext): CoachAnswer {
  const trimmed = question.trim();
  const qNorm = normalizeText(trimmed);
  const level = context.level;

  if (!qNorm) return fallbackAnswer(level);

  // 1. Refus explicite des demandes de conseil personnalisé, de signal ou de prédiction.
  if (isAdviceRequest(qNorm)) return buildAdviceRefusal(level);

  // 2. Analyse contextuelle des opérations simulées de l'utilisateur.
  if (isOutcomeQuestion(qNorm, 'loss')) return buildOutcomeAnswer(context, level, 'loss');
  if (isOutcomeQuestion(qNorm, 'win')) return buildOutcomeAnswer(context, level, 'win');

  // 3. Salutations et remerciements.
  const words = qNorm.split(' ');
  if (words.length <= 6 && ['bonjour', 'salut', 'bonsoir', 'hello', 'coucou', 'hey'].some((word) => words[0] === word)) {
    return greetingAnswer(level);
  }
  if (words.length <= 5 && (qNorm === 'merci' || qNorm.startsWith('merci ') || qNorm === 'ok merci' || qNorm === 'super merci')) {
    return thanksAnswer(level);
  }

  // 4. Reprise d'une leçon (« Explique-moi la leçon … »).
  if (isLessonReview(qNorm)) {
    const lessonAnswer = matchLessonReview(qNorm, level);
    if (lessonAnswer) return lessonAnswer;
    if (qNorm.includes('lecon')) {
      // Question de révision sans titre précis : on propose les leçons du parcours.
      const suggestions = LEVEL_SUGGESTIONS[level];
      return {
        entryId: 'lecon-introuvee',
        title: 'Quelle leçon souhaitez-vous revoir ?',
        content: buildContent(level, {
          facts: [
            "Je peux reprendre une leçon précise du parcours débutant : marchés, bases du trading, graphiques, gestion du risque ou pratique.",
            "Chaque leçon contient une introduction, une explication illustrée, un exemple, un exercice, un quiz et un récapitulatif.",
          ],
          uncertainties: ["Précisez le titre de la leçon ou choisissez une suggestion ci-dessous pour que je vous réponde précisément."],
        }),
        followUps: [
          "Explique-moi la leçon « Qu'est-ce qu'une action ? »",
          "Explique-moi la leçon « Stop-loss »",
          "Explique-moi la leçon « Chandeliers japonais »",
          "Explique-moi la leçon « Ratio risque/rendement »",
        ],
        terms: [],
        lessonId: null,
      };
    }
  }

  // 5. Base de connaissances pédagogiques.
  const entry = matchEntry(qNorm);
  if (entry) return entryToAnswer(entry, level);

  // 6. Définitions du glossaire.
  const glossary = matchGlossaryAnswer(qNorm, level);
  if (glossary) return glossary;

  // 7. Repli honnête : aucune invention.
  return fallbackAnswer(level);
}

export { LEVEL_SUGGESTIONS };
