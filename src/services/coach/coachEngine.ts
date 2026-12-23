import type { CoachAnswer, CoachContext, Lesson, TradingLevel } from '../../types';
import { getLesson, LESSONS } from '../../data/course';
import { detectGlossaryTerms, getGlossaryTermById, getGlossaryTermByName, GLOSSARY } from '../../data/glossary';
import { normalizeText } from '../../utils/text';
import { KNOWLEDGE_ENTRIES, type CoachKnowledgeEntry } from './knowledge';

export const COACH_DISCLAIMER =
  "TradeCoach est un assistant pédagogique local. Il ne donne pas de conseil personnalisé, ne prédit pas les marchés et n'invente ni cours ni source.";

const LEVEL_SUGGESTIONS: Record<TradingLevel, string[]> = {
  beginner: [
    "Qu'est-ce qu'une action ?",
    'À quoi sert un stop-loss ?',
    "Quelle est la différence entre une action et un ETF ?",
    'Comment fonctionne TradeLab ?',
  ],
  intermediate: [
    'Explique-moi le fonctionnement du Forex.',
    "Qu'est-ce qu'un ratio risque/rendement ?",
    'Comment lire les chandeliers japonais ?',
    "Comment calculer la taille de ma position ?",
  ],
  advanced: [
    'Comment le levier peut-il amplifier les pertes ?',
    'Comment sont calculés les frais de courtage ?',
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
      "Je peux en revanche expliquer une notion, détailler un calcul de risque ou clarifier une donnée de marché.",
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
    "Peux-tu me donner un exemple concret ?",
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
      "Je peux expliquer une notion vue dans Academy, détailler un calcul ou vous aider à interpréter une donnée de marché. Je ne donne pas de signaux d'achat ou de vente et je ne prédis pas les cours.",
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
      "Avec plaisir. Continuez à explorer les leçons et les fiches d’actifs : c’est en révisant régulièrement que l’on progresse le plus.",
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
      "Je m'appuie sur des contenus pédagogiques locaux ; je n'appelle aucun service externe et je n'invente ni cours ni source.",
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

/** Répond à une question à partir de la base locale et du niveau de l’utilisateur. */
export function askCoach(question: string, context: CoachContext): CoachAnswer {
  const trimmed = question.trim();
  const qNorm = normalizeText(trimmed);
  const level = context.level;

  if (!qNorm) return fallbackAnswer(level);

  // 1. Refus explicite des demandes de conseil personnalisé, de signal ou de prédiction.
  if (isAdviceRequest(qNorm)) return buildAdviceRefusal(level);

  // 2. Salutations et remerciements.
  const words = qNorm.split(' ');
  if (words.length <= 6 && ['bonjour', 'salut', 'bonsoir', 'hello', 'coucou', 'hey'].some((word) => words[0] === word)) {
    return greetingAnswer(level);
  }
  if (words.length <= 5 && (qNorm === 'merci' || qNorm.startsWith('merci ') || qNorm === 'ok merci' || qNorm === 'super merci')) {
    return thanksAnswer(level);
  }

  // 3. Reprise d'une leçon (« Explique-moi la leçon … »).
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

  // 4. Base de connaissances pédagogiques.
  const entry = matchEntry(qNorm);
  if (entry) return entryToAnswer(entry, level);

  // 5. Définitions du glossaire.
  const glossary = matchGlossaryAnswer(qNorm, level);
  if (glossary) return glossary;

  // 6. Repli honnête : aucune invention.
  return fallbackAnswer(level);
}

export { LEVEL_SUGGESTIONS };
