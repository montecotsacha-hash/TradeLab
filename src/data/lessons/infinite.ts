/**
 * Entraînement illimité : générateur déterministe de leçons complètes.
 * Chaque numéro ordinal (1, 2, 3…) produit toujours la même leçon : atelier
 * chiffré ou notion expliquée sous un angle différent. Aucune limite haute :
 * la bibliothèque de base (INFINITE_LESSON_COUNT) peut être dépassée à volonté.
 */
import type { CourseModule, KeyTerm, Lesson, LessonExercise, LessonSection, QuizQuestion } from '../../types';
import type { LessonMeta } from '../courseMeta';
import { getGlossaryTermByName } from '../glossary';
import { ex, lesson, num, q } from './builders';
import { fr, mulberry32, pick, randInt, round } from './drills/utils';
import { INFINITE_CONCEPTS, type InfiniteConcept } from './infiniteConcepts';

export const INFINITE_MODULE_ID = 'infinite';

export const INFINITE_MODULE: CourseModule = {
  id: INFINITE_MODULE_ID,
  order: 31,
  title: 'Entraînement illimité',
  shortTitle: 'Illimité',
  description: 'Des leçons et ateliers chiffrés générés à la demande, pour s’entraîner sans jamais manquer de contenu.',
  illustration: 'indicators',
};

/** Identifiant stable d'une leçon générée : inf-0001, inf-0002… */
export function infiniteLessonId(ordinal: number): string {
  const n = normalizeOrdinal(ordinal);
  return `inf-${String(n).padStart(4, '0')}`;
}

/** Extrait le numéro d'ordre d'un identifiant de leçon générée, sinon null. */
export function parseInfiniteLessonId(id: string): number | null {
  const match = /^inf-(\d{1,9})$/.exec(id);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

export function isInfiniteLessonId(id: string): boolean {
  return parseInfiniteLessonId(id) !== null;
}

function normalizeOrdinal(ordinal: number): number {
  const n = Number.isFinite(ordinal) ? Math.trunc(ordinal) : 1;
  return Math.max(1, n);
}

type Rng = () => number;

interface Draft {
  title: string;
  shortDescription: string;
  durationMinutes: number;
  intro: string;
  sections: LessonSection[];
  example: { title: string; body: string[]; takeaway: string };
  exercise: LessonExercise;
  quiz: QuizQuestion[];
  summary: string[];
  keyTerms: KeyTerm[];
}

type NumericTemplate = (rng: Rng, roundIndex: number) => Draft;

/** Nombre sans zéros décimaux inutiles, avec séparateurs français. */
function fmt(value: number, decimals = 2): string {
  const text = fr(value, decimals);
  if (decimals === 0) return text;
  return text.replace(new RegExp(`(,\\d*?)0+$`), '$1').replace(/,$/, '');
}

/** Question à 3 options dont la position de la bonne réponse varie avec la graine. */
function ask(
  rng: Rng,
  question: string,
  correct: string,
  wrongA: string,
  wrongB: string,
  explanation: string,
): QuizQuestion {
  return q(question, correct, wrongA, wrongB, explanation, randInt(rng, 0, 2));
}

/** Terme clé : reprend la définition du glossaire quand le terme y figure. */
function glossaryTerm(name: string, fallback = ''): KeyTerm {
  const entry = getGlossaryTermByName(name);
  return { term: name, definition: entry?.definition ?? fallback };
}

// ── Ateliers chiffrés ───────────────────────────────────────────────────────

/** 1. Taille de position à partir du capital, du risque et du stop. */
function positionSizeLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const capital = pick(rng, [2000, 3000, 5000, 8000, 10000, 15000, 20000, 25000, 30000, 50000]);
  const riskPct = pick(rng, [0.5, 1, 1.5, 2]);
  const entry = round(randInt(rng, 24, 180) + pick(rng, [0, 0.5]), 2);
  const distance = pick(rng, [2, 3, 4, 5, 6, 8, 10]);
  const stop = round(entry - distance, 2);
  const riskAmount = round((capital * riskPct) / 100, 2);
  const quantity = round(riskAmount / distance, 2);
  const exCapital = capital / 2;
  const exRisk = riskPct === 2 ? 1 : 2;
  const exDist = distance + 1;
  const exAmount = round((exCapital * exRisk) / 100, 2);
  const exQty = round(exAmount / exDist, 2);
  const doubleRisk = round(riskAmount * 2, 2);
  const fivePct = round(capital * 0.05, 2);

  return {
    title: `Taille de position n° ${n} : capital ${fmt(capital, 0)} €, risque ${fmt(riskPct)} %`,
    shortDescription: `Calculer combien d’actions acheter pour risquer exactement ${fmt(riskPct)} % du capital si le stop est touché.`,
    durationMinutes: 5,
    intro:
      'La taille d’une position ne se choisit pas au hasard : elle découle du capital, du risque accepté et de la distance jusqu’au stop-loss. Un même capital ne permet donc pas d’acheter la même quantité sur toutes les opérations.',
    sections: [
      {
        title: 'La formule de la taille de position',
        body: [
          `Vous disposez de ${fmt(capital, 0)} € et acceptez de risquer ${fmt(riskPct)} % par opération, soit ${fmt(riskAmount)} €. Le prix d’achat envisagé est de ${fmt(entry)} € et le stop-loss est placé à ${fmt(stop)} €, soit ${fmt(distance)} € de distance.`,
          'La quantité se calcule en divisant le montant risqué par la distance au stop : c’est la perte subie par action si le stop est touché qui détermine combien d’actions peuvent être achetées.',
        ],
        bullets: [
          'Montant risqué = capital × risque % ÷ 100.',
          'Distance au stop = prix d’entrée − niveau du stop.',
          'Quantité = montant risqué ÷ distance au stop.',
        ],
      },
      {
        title: 'Pourquoi le stop fixe la quantité',
        body: [
          'Si le stop est proche, chaque action risque peu : la position peut être plus grande. S’il est éloigné, chaque action risque davantage : il faut acheter moins d’actions pour conserver le même risque en euros.',
          'Choisir la quantité avant le stop revient à laisser le marché décider de votre perte. Le stop se place d’abord selon la lecture du graphique, la quantité se calcule ensuite.',
        ],
      },
    ],
    example: {
      title: `Exemple : capital ${fmt(exCapital, 0)} €, risque ${fmt(exRisk)} %`,
      body: [
        `Montant risqué : ${fmt(exCapital, 0)} × ${fmt(exRisk)} ÷ 100 = ${fmt(exAmount)} €.`,
        `Distance au stop : ${fmt(exDist)} €. La quantité maximale est donc ${fmt(exAmount)} ÷ ${fmt(exDist)} = ${fmt(exQty)} actions (arrondi au centième).`,
        `Si le stop est touché, la perte est d’environ ${fmt(round(exQty * exDist, 2))} €, soit bien ${fmt(exRisk)} % du capital.`,
      ],
      takeaway: 'Le stop fixe la distance, la distance fixe la quantité : le risque en euros reste sous contrôle.',
    },
    exercise: num(
      `Vous disposez de ${fmt(capital, 0)} € et acceptez de risquer ${fmt(riskPct)} % sur une action achetée ${fmt(entry)} € avec un stop-loss à ${fmt(stop)} €. Combien d’actions pouvez-vous acheter (arrondi au centième) ?`,
      'actions',
      quantity,
      `Montant risqué = ${fmt(capital, 0)} × ${fmt(riskPct)} ÷ 100 ; distance au stop = ${fmt(entry)} − ${fmt(stop)} = ${fmt(distance)} €.`,
      `${fmt(capital, 0)} × ${fmt(riskPct)} ÷ 100 = ${fmt(riskAmount)} € ; ${fmt(riskAmount)} ÷ ${fmt(distance)} = ${fmt(quantity)} actions.`,
      0.05,
    ),
    quiz: [
      ask(
        rng,
        'Quelle formule donne la taille de position ?',
        '(Capital × risque %) ÷ distance au stop',
        '(Capital × distance au stop) ÷ risque %',
        'Capital ÷ (risque % × distance au stop)',
        'On calcule la perte acceptée en euros, puis on la divise par la perte par action si le stop est touché.',
      ),
      ask(
        rng,
        'À capital et risque identiques, si le stop-loss est placé plus loin du prix d’entrée, la quantité à acheter…',
        'diminue',
        'augmente',
        'ne change pas',
        'Chaque action risque davantage : il faut en acheter moins pour garder le même risque total.',
      ),
      ask(
        rng,
        `Avec ${fmt(capital, 0)} € et ${fmt(riskPct)} % de risque, quel montant acceptez-vous de perdre si le stop est touché ?`,
        `${fmt(riskAmount)} €`,
        `${fmt(doubleRisk)} €`,
        `${fmt(fivePct)} €`,
        `Le risque par opération vaut ${fmt(capital, 0)} × ${fmt(riskPct)} ÷ 100 = ${fmt(riskAmount)} €.`,
      ),
      ask(
        rng,
        'Pourquoi placer le stop-loss avant de calculer la quantité ?',
        'Parce que la distance au stop détermine la perte par action, donc la quantité',
        'Parce que le stop garantit que le prix va remonter',
        'Parce qu’un stop plus large permet toujours de gagner plus',
        'Le stop est un choix d’analyse ; la quantité s’en déduit pour que la perte reste égale au risque accepté.',
      ),
    ],
    summary: [
      'Montant risqué = capital × risque % ÷ 100.',
      'Quantité = montant risqué ÷ distance au stop.',
      'Le stop se place avant la quantité : il plafonne la perte si le marché va contre vous.',
    ],
    keyTerms: [glossaryTerm('Taille de position'), glossaryTerm('Risque par opération'), glossaryTerm('Distance au stop')],
  };
}

/** 2. Ratio risque/rendement d'un plan complet. */
function riskRewardLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const entry = round(randInt(rng, 30, 220) + pick(rng, [0, 0.5]), 2);
  const riskD = round(randInt(rng, 150, 900) / 100, 2);
  const rewardD = round(randInt(rng, 250, 2400) / 100, 2);
  const stop = round(entry - riskD, 2);
  const target = round(entry + rewardD, 2);
  const ratio = round(rewardD / riskD, 2);
  const exReward = pick(rng, [6, 8, 10, 12, 14, 16, 18]);
  const exRatio = round(exReward / 4, 2);

  return {
    title: `Ratio risque/rendement n° ${n} : entrée ${fmt(entry)} €, stop ${fmt(stop)} €, objectif ${fmt(target)} €`,
    shortDescription: 'Comparer le gain visé au risque pris avant d’ouvrir une position.',
    durationMinutes: 4,
    intro:
      'Le ratio risque/rendement compare deux distances : celle qui sépare l’entrée de l’objectif, et celle qui sépare l’entrée du stop-loss. Il se calcule avant l’entrée, pour savoir si le plan mérite d’être pris.',
    sections: [
      {
        title: 'La formule',
        body: [
          `Ici, l’entrée est à ${fmt(entry)} €, le stop à ${fmt(stop)} € (risque de ${fmt(riskD)} € par action) et l’objectif à ${fmt(target)} € (gain visé de ${fmt(rewardD)} € par action).`,
          'Le ratio se calcule en divisant le gain potentiel par le risque : (objectif − entrée) ÷ (entrée − stop-loss). Un ratio de 2:1 signifie que l’on cherche à gagner deux fois ce que l’on risque.',
        ],
        bullets: [
          'Risque par action = entrée − stop-loss.',
          'Gain visé par action = objectif − entrée.',
          'Ratio = gain visé ÷ risque par action.',
        ],
      },
      {
        title: 'Un ratio ne suffit pas',
        body: [
          'Un ratio élevé ne garantit rien si l’objectif est irréaliste ou si le stop est placé au hasard. Les deux niveaux doivent avoir du sens sur le graphique.',
          'Le ratio sert aussi à estimer le taux de réussite nécessaire : plus le ratio est faible, plus il faut gagner souvent.',
        ],
      },
    ],
    example: {
      title: 'Exemple : entrée 100 €, stop 96 €, objectif variable',
      body: [
        `Risque : 100 − 96 = 4 € par action. Gain visé : ${fmt(exReward)} € par action si l’objectif est fixé à ${fmt(100 + exReward)} €.`,
        `Ratio : ${fmt(exReward)} ÷ 4 = ${fmt(exRatio)}:1.`,
      ],
      takeaway: 'Un bon ratio se constate sur des niveaux crédibles, pas en déplaçant le stop ou l’objectif après coup.',
    },
    exercise: num(
      `Une action est achetée ${fmt(entry)} € avec un stop-loss à ${fmt(stop)} € et un objectif à ${fmt(target)} €. Quel est le ratio risque/rendement (arrondi au centième) ?`,
      ':1',
      ratio,
      'Ratio = (objectif − entrée) ÷ (entrée − stop-loss).',
      `(${fmt(target)} − ${fmt(entry)}) ÷ (${fmt(entry)} − ${fmt(stop)}) = ${fmt(rewardD)} ÷ ${fmt(riskD)} = ${fmt(ratio)}:1.`,
      0.05,
    ),
    quiz: [
      ask(
        rng,
        'Comment calcule-t-on le ratio risque/rendement d’un projet d’achat ?',
        '(Objectif − entrée) ÷ (entrée − stop-loss)',
        '(Entrée − stop-loss) ÷ (objectif − entrée)',
        '(Objectif + entrée) ÷ 2',
        'On divise le gain visé par action par le risque par action.',
      ),
      ask(
        rng,
        'Avec un ratio de 2:1, quel taux de réussite suffit à être positif hors frais ?',
        'Plus d’un tiers',
        'Plus de la moitié',
        'Plus de 80 %',
        'Le seuil vaut 1 ÷ (1 + 2) = 33,3 % environ : au-delà, l’espérance devient positive.',
      ),
      ask(
        rng,
        'Un ratio de 4:1 garantit-il de gagner sur le long terme ?',
        'Non : il faut aussi un taux de réussite suffisant et des frais maîtrisés',
        'Oui : au-dessus de 3:1, une stratégie gagne à coup sûr',
        'Non : le ratio risque/rendement n’a aucune importance',
        'Le ratio fixe seulement le seuil de réussite. La qualité des niveaux, la discipline et les frais déterminent le résultat réel.',
      ),
      ask(
        rng,
        'Que se passe-t-il si vous rapprochez l’objectif sans changer le stop ?',
        'Le ratio diminue et le seuil de réussite augmente',
        'Le ratio augmente et le risque diminue',
        'Le ratio ne change pas car seul le stop compte',
        'Un objectif plus proche réduit le gain visé : le rapport gain/risque baisse.',
      ),
    ],
    summary: [
      'Ratio = gain visé par action ÷ risque par action.',
      'Plus le ratio est élevé, plus le taux de réussite nécessaire est faible.',
      'Le ratio n’a de valeur que si le stop et l’objectif sont crédibles sur le graphique.',
    ],
    keyTerms: [glossaryTerm('Ratio risque/rendement'), glossaryTerm('Taux de réussite'), glossaryTerm('Objectif')],
  };
}

/** 3. Seuil de réussite nécessaire selon le ratio. */
function breakEvenLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const rr = pick(rng, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]);
  const answer = round(100 / (1 + rr), 1);

  return {
    title: `Seuil de réussite n° ${n} : ratio ${fmt(rr)}:1`,
    shortDescription: `Trouver le taux de réussite minimal qui rend une stratégie rentable avec un ratio de ${fmt(rr)}:1.`,
    durationMinutes: 4,
    intro:
      'Une stratégie ne se juge pas seulement à son taux de réussite : elle dépend aussi de ce qu’elle gagne quand elle a raison et de ce qu’elle perd quand elle a tort. Le seuil de réussite indique le minimum à atteindre pour ne pas perdre d’argent.',
    sections: [
      {
        title: 'Le seuil d’équilibre',
        body: [
          `Avec un ratio de ${fmt(rr)}:1, chaque opération gagnante rapporte ${fmt(rr)} fois ce que coûte une opération perdante. À l’équilibre, les gains cumulés égalent les pertes cumulées.`,
          'Le taux de réussite minimal se calcule par la formule : 1 ÷ (1 + ratio). Avec un ratio de 2:1, il faut donc gagner plus d’une opération sur trois.',
        ],
        bullets: ['Seuil = 1 ÷ (1 + ratio).', 'Ratio 1:1 → 50 %.', 'Ratio 3:1 → 25 %.'],
      },
      {
        title: 'Ce que le seuil ne dit pas',
        body: [
          'Le seuil est calculé hors frais. Spread, commissions, glissement et impôts relèvent la barre : il faut gagner un peu plus souvent pour réellement gagner.',
          'Le seuil ne dit rien non plus sur les séries de pertes : même avec 40 % de réussite, plusieurs pertes consécutives sont normales et doivent être supportées sans casser le plan.',
        ],
      },
    ],
    example: {
      title: 'Exemple : ratio 2:1 et 100 opérations',
      body: [
        'Avec un ratio de 2:1, 34 opérations gagnantes rapportent 68 unités et 66 opérations perdantes en coûtent 66 : le résultat est légèrement positif.',
        'Avec 33 opérations gagnantes seulement, le résultat est nul ou négatif. Le seuil se situe donc autour de 33,3 %.',
      ],
      takeaway: 'Taux de réussite et ratio se complètent : un ratio élevé compense un taux de réussite plus faible.',
    },
    exercise: num(
      `Avec un ratio risque/rendement de ${fmt(rr)}:1, quel taux de réussite minimal permet d’être à l’équilibre hors frais (arrondi au dixième) ?`,
      '%',
      answer,
      'Seuil = 1 ÷ (1 + ratio), exprimé en pourcentage.',
      `1 ÷ (1 + ${fmt(rr)}) = ${fmt(round(1 / (1 + rr), 4))}, soit ${fmt(answer)} %.`,
      0.1,
    ),
    quiz: [
      ask(
        rng,
        'Quelle formule donne le taux de réussite minimal à l’équilibre ?',
        '1 ÷ (1 + ratio)',
        'ratio ÷ (1 + ratio)',
        '1 ÷ ratio',
        'On cherche la proportion p telle que p × ratio = (1 − p), ce qui donne p = 1 ÷ (1 + ratio).',
      ),
      ask(
        rng,
        'Avec un ratio de 3:1, le seuil de réussite hors frais est d’environ…',
        '25 %',
        '33 %',
        '50 %',
        '1 ÷ (1 + 3) = 0,25, soit 25 % des opérations gagnantes.',
      ),
      ask(
        rng,
        'Pourquoi le seuil réel est-il plus élevé que le seuil théorique ?',
        'À cause des frais, du spread et du glissement qui réduisent chaque gain',
        'Parce que le ratio change à chaque opération',
        'Parce que les marchés sont toujours efficients',
        'Chaque coût d’exécution ampute le gain : il faut donc réussir un peu plus souvent pour compenser.',
      ),
      ask(
        rng,
        'Une stratégie qui risque 2 € pour viser 1 € de gain (ratio 1:2) demande…',
        'un taux de réussite supérieur à deux tiers',
        'un taux de réussite inférieur à un tiers',
        'aucun seuil particulier',
        '1 ÷ (1 + 0,5) ≈ 66,7 % : quand le gain est plus petit que le risque, il faut gagner très souvent.',
      ),
    ],
    summary: [
      'Seuil de réussite = 1 ÷ (1 + ratio).',
      'Plus le ratio est faible, plus il faut gagner souvent.',
      'Les frais et le glissement relèvent le seuil réel.',
    ],
    keyTerms: [glossaryTerm('Taux de réussite'), glossaryTerm('Ratio risque/rendement'), glossaryTerm('Espérance mathématique')],
  };
}

/** 4. Récupération nécessaire après une baisse. */
function recoveryLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const lossPct = pick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 75, 80]);
  const answer = round((1 / (1 - lossPct / 100) - 1) * 100, 1);
  const remaining = 100 - lossPct;
  const amount = pick(rng, [1000, 2000, 5000, 10000]);

  return {
    title: `Récupération n° ${n} : après une baisse de ${fmt(lossPct, 0)} %`,
    shortDescription: `Calculer la hausse nécessaire pour revenir au capital de départ après une baisse de ${fmt(lossPct, 0)} %.`,
    durationMinutes: 4,
    intro:
      'Une perte et un gain de même pourcentage ne s’annulent pas. Plus la baisse est profonde, plus la hausse nécessaire pour revenir au point de départ devient disproportionnée. C’est l’une des raisons pour lesquelles protéger le capital compte autant que chercher des gains.',
    sections: [
      {
        title: 'Pourquoi la hausse nécessaire dépasse la baisse',
        body: [
          `Après une baisse de ${fmt(lossPct, 0)} %, il ne reste que ${fmt(remaining, 0)} % du capital. La hausse s’applique désormais à une base plus petite : il faut donc gagner ${fmt(answer)} % de cette base pour retrouver le montant initial.`,
          'La formule est : hausse nécessaire = (1 ÷ (1 − baisse)) − 1, avec la baisse exprimée en décimal.',
        ],
        bullets: [
          'Baisse de 20 % → hausse nécessaire de 25 %.',
          'Baisse de 50 % → hausse nécessaire de 100 %.',
          'Plus la perte est profonde, plus l’effort de récupération grandit.',
        ],
      },
      {
        title: 'Le lien avec la gestion du risque',
        body: [
          'Un drawdown profond ne pénalise pas seulement le capital : il pèse aussi sur la psychologie et pousse parfois à prendre des risques excessifs pour se refaire.',
          'Limiter chaque perte avec un stop-loss et une taille de position adaptée évite d’avoir à réaliser une hausse exceptionnelle pour seulement revenir à l’équilibre.',
        ],
      },
    ],
    example: {
      title: `Exemple : ${fmt(amount, 0)} € après une baisse de ${fmt(lossPct, 0)} %`,
      body: [
        `Valeur restante : ${fmt(amount, 0)} × ${fmt(remaining / 100, 2)} = ${fmt(round((amount * remaining) / 100, 2))} €.`,
        `Pour revenir à ${fmt(amount, 0)} €, il faut gagner ${fmt(answer)} % : ${fmt(round((amount * remaining) / 100, 2))} × ${fmt(round(1 + answer / 100, 3))} ≈ ${fmt(amount, 0)} €.`,
      ],
      takeaway: 'Éviter les grosses pertes coûte moins d’efforts que devoir les récupérer.',
    },
    exercise: num(
      `Un portefeuille baisse de ${fmt(lossPct, 0)} %. Quelle hausse en pourcentage faut-il réaliser pour revenir exactement à sa valeur de départ (arrondi au dixième) ?`,
      '%',
      answer,
      'Hausse nécessaire = (1 ÷ (1 − baisse)) − 1, puis × 100.',
      `Après −${fmt(lossPct, 0)} %, il reste ${fmt(remaining, 0)} % du capital : 1 ÷ ${fmt(remaining / 100, 2)} − 1 = ${fmt(round(answer / 100, 4))}, soit ${fmt(answer)} %.`,
      0.1,
    ),
    quiz: [
      ask(
        rng,
        'Quelle formule donne la hausse nécessaire pour récupérer une baisse ?',
        '(1 ÷ (1 − baisse)) − 1',
        '(1 − baisse) × 100',
        'baisse ÷ 2',
        'On divise 1 par la valeur restante, puis on retire 1 pour obtenir la hausse relative nécessaire.',
      ),
      ask(
        rng,
        'Après une baisse de 50 %, quelle hausse ramène au capital de départ ?',
        '100 %',
        '50 %',
        '25 %',
        'Il reste la moitié du capital : il faut la doubler, soit une hausse de 100 %.',
      ),
      ask(
        rng,
        'Une perte de 20 % suivie d’un gain de 20 % ramène-t-elle au point de départ ?',
        'Non : il manque 4 % (0,8 × 1,2 = 0,96)',
        'Oui : les deux variations s’annulent',
        'Oui, mais seulement si le montant dépasse 1 000 €',
        'Les pourcentages s’appliquent à des bases différentes : 0,8 × 1,2 = 0,96, soit 4 % de moins qu’au départ.',
      ),
      ask(
        rng,
        'Quel est le meilleur moyen de limiter la hausse nécessaire pour récupérer ?',
        'Limiter les pertes importantes grâce au stop-loss et à une taille de position adaptée',
        'Augmenter la taille des positions après une baisse',
        'Attendre sans plan que le prix revienne',
        'Moins la baisse est profonde, plus la récupération demandée reste raisonnable.',
      ),
    ],
    summary: [
      'La hausse nécessaire après une baisse est (1 ÷ (1 − baisse)) − 1.',
      'Les pourcentages ne s’additionnent pas : −20 % puis +20 % laisse une perte de 4 %.',
      'Protéger le capital évite les récupérations disproportionnées.',
    ],
    keyTerms: [glossaryTerm('Récupération'), glossaryTerm('Drawdown'), glossaryTerm('Stop-loss')],
  };
}

/** 5. Croissance d'un capital à intérêts composés. */
function compoundLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const capital = pick(rng, [1000, 2000, 5000, 8000, 10000, 15000, 20000, 25000, 50000]);
  const rate = pick(rng, [3, 4, 5, 6, 7, 8, 9, 10, 12]);
  const years = randInt(rng, 2, 25);
  const answer = round(capital * (1 + rate / 100) ** years, 2);
  const interest = round(answer - capital, 2);
  const exFinal = round(1000 * (1 + rate / 100) ** 10, 2);

  return {
    title: `Croissance composée n° ${n} : ${fmt(capital, 0)} € à ${fmt(rate, 0)} % pendant ${years} ans`,
    shortDescription: `Calculer la valeur finale d’un capital placé à ${fmt(rate, 0)} % par an pendant ${years} ans, intérêts composés.`,
    durationMinutes: 5,
    intro:
      'Avec les intérêts composés, les gains s’ajoutent au capital et travaillent à leur tour. Année après année, la croissance s’accélère : c’est ce mécanisme qui rend la durée si puissante, même avec un rendement modeste.',
    sections: [
      {
        title: 'La formule des intérêts composés',
        body: [
          `Un capital de ${fmt(capital, 0)} € placé à ${fmt(rate, 0)} % par an ne rapporte pas la même somme chaque année : la première année, les intérêts valent ${fmt(round((capital * rate) / 100, 2))} €, puis ils s’ajoutent au capital et rapportent davantage l’année suivante.`,
          'La valeur finale se calcule en multipliant le capital par (1 + taux ÷ 100) autant de fois qu’il y a d’années : capital × (1 + taux ÷ 100)^années.',
        ],
        bullets: [
          'Chaque année, le capital est multiplié par (1 + taux ÷ 100).',
          'Les intérêts de l’année précédente deviennent du capital.',
          'La durée amplifie fortement l’effet du taux.',
        ],
      },
      {
        title: 'Ce que cela change pour l’investisseur',
        body: [
          'Sur une longue période, quelques points de frais ou de rendement en moins changent beaucoup le résultat final. À l’inverse, commencer tôt laisse plus de temps à la mécanique de se déployer.',
          'Les intérêts composés fonctionnent aussi à la baisse : une perte réduit le capital qui produit les gains suivants. La régularité et la protection du capital comptent donc autant que le taux visé.',
        ],
      },
    ],
    example: {
      title: `Exemple : 1 000 € à ${fmt(rate, 0)} % pendant 10 ans`,
      body: [
        `Valeur finale : 1 000 × (1 + ${fmt(rate, 0)} ÷ 100)^10 = ${fmt(exFinal)} €.`,
        `Dont ${fmt(round(exFinal - 1000, 2))} € d’intérêts cumulés, contre ${fmt(round((1000 * rate * 10) / 100, 2))} € si les intérêts n’étaient pas composés.`,
      ],
      takeaway: 'Le temps et la régularité transforment un rendement modeste en écart important sur le capital final.',
    },
    exercise: num(
      `Un capital de ${fmt(capital, 0)} € est placé à ${fmt(rate, 0)} % par an avec intérêts composés pendant ${years} ans. Quelle est sa valeur finale (arrondie au centime) ?`,
      '€',
      answer,
      `Valeur finale = capital × (1 + taux ÷ 100)^années, soit ${fmt(capital, 0)} × ${fmt(round(1 + rate / 100, 2))}^${years}.`,
      `${fmt(capital, 0)} × ${fmt(round(1 + rate / 100, 4))}^${years} = ${fmt(answer)} €, dont ${fmt(interest)} € d’intérêts.`,
      0.05,
    ),
    quiz: [
      ask(
        rng,
        'Quelle formule donne la valeur finale avec intérêts composés ?',
        'Capital × (1 + taux ÷ 100)^années',
        'Capital × (1 + taux × années ÷ 100)',
        'Capital + taux × années',
        'Chaque année multiplie le capital par (1 + taux ÷ 100) : on répète donc cette multiplication.',
      ),
      ask(
        rng,
        'Pourquoi les intérêts composés accélèrent-ils la croissance du capital ?',
        'Parce que les intérêts s’ajoutent au capital et produisent à leur tour des intérêts',
        'Parce que le taux d’intérêt augmente automatiquement chaque année',
        'Parce que les frais diminuent avec le temps',
        'Le rendement s’applique à un capital de plus en plus grand, intérêts compris.',
      ),
      ask(
        rng,
        'À taux positif, doubler la durée d’un placement à intérêts composés…',
        'multiplie le capital final par (1 + taux ÷ 100)^années',
        'double exactement le capital final',
        'laisse le capital final identique',
        'Doubler la durée ajoute une seconde période de croissance : le capital final est multiplié par le facteur (1 + taux ÷ 100)^années, donc il augmente sans simplement doubler.',
      ),
      ask(
        rng,
        'Quel est l’effet de frais de gestion plus élevés sur un placement long terme ?',
        'Ils réduisent le rendement net et donc l’effet des intérêts composés',
        'Ils n’ont aucun effet sur le long terme',
        'Ils augmentent le capital final',
        'Les frais sont prélevés chaque année sur un capital qui grossit : leur coût cumulé est important.',
      ),
    ],
    summary: [
      'Valeur finale = capital × (1 + taux ÷ 100)^années.',
      'Les intérêts s’ajoutent au capital et produisent à leur tour des intérêts.',
      'La durée et des frais faibles amplifient le résultat final.',
    ],
    keyTerms: [glossaryTerm('Intérêts composés'), glossaryTerm('Rendement composé'), glossaryTerm('Horizon de placement')],
  };
}

/** 6. Coût complet d'un aller-retour (frais proportionnels). */
function roundTripFeesLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const amount = randInt(rng, 4, 60) * 250;
  const feePct = pick(rng, [0.1, 0.2, 0.25, 0.5, 0.75, 1]);
  const oneWay = round((amount * feePct) / 100, 2);
  const total = round(oneWay * 2, 2);
  const breakEvenPct = round(feePct * 2, 2);

  return {
    title: `Frais aller-retour n° ${n} : ${fmt(amount, 0)} €, ${fmt(feePct)} % par ordre`,
    shortDescription: 'Calculer le coût total des frais d’un achat suivi d’une revente.',
    durationMinutes: 4,
    intro:
      'Chaque ordre exécuté peut coûter des frais. Sur un aller-retour, ils sont payés deux fois : à l’achat et à la vente. Les additionner avant d’entrer évite de croire gagnante une opération qui est en réalité à l’équilibre ou perdante.',
    sections: [
      {
        title: 'Deux ordres, deux fois des frais',
        body: [
          `Avec des frais de ${fmt(feePct)} % par ordre sur un montant de ${fmt(amount, 0)} €, un seul ordre coûte ${fmt(amount, 0)} × ${fmt(feePct)} ÷ 100 = ${fmt(oneWay)} €.`,
          'L’aller-retour comprend l’ordre d’achat et l’ordre de vente : le coût total est donc le double, soit ici deux fois la somme précédente.',
        ],
        bullets: [
          'Frais d’un ordre = montant × taux de frais ÷ 100.',
          'Aller-retour = frais d’achat + frais de vente.',
          'Le cours doit monter d’au moins le coût total en pourcentage pour être à l’équilibre.',
        ],
      },
      {
        title: 'Le seuil de rentabilité',
        body: [
          `Ici, l’aller-retour coûte environ ${fmt(breakEvenPct)} % du montant engagé. Le prix doit donc monter d’un peu plus de ${fmt(breakEvenPct)} % pour que l’opération soit seulement neutre.`,
          'Sur une stratégie qui multiplie les allers-retours, ces frais répétés pèsent bien plus que sur un investissement de long terme.',
        ],
      },
    ],
    example: {
      title: `Exemple : ${fmt(amount, 0)} € d’actions achetées puis revendues au même prix`,
      body: [
        `Frais d’achat : ${fmt(amount, 0)} × ${fmt(feePct)} ÷ 100 = ${fmt(oneWay)} €. Frais de vente : ${fmt(oneWay)} €.`,
        `Coût total : ${fmt(total)} €. Même si le cours ne bouge pas, l’opération perd ${fmt(total)} €.`,
      ],
      takeaway: 'Des frais faibles en pourcentage restent certains : sur un aller-retour, ils amputent le résultat.',
    },
    exercise: num(
      `Vous achetez pour ${fmt(amount, 0)} € d’actions puis vous les revendez au même prix. Les frais sont de ${fmt(feePct)} % par ordre. Quel est le coût total des frais de l’aller-retour (arrondi au centime) ?`,
      '€',
      total,
      `Un ordre coûte ${fmt(amount, 0)} × ${fmt(feePct)} ÷ 100 ; il y a deux ordres.`,
      `${fmt(amount, 0)} × ${fmt(feePct)} ÷ 100 = ${fmt(oneWay)} € par ordre, soit ${fmt(oneWay)} × 2 = ${fmt(total)} €.`,
      0.05,
    ),
    quiz: [
      ask(
        rng,
        'Sur un aller-retour, les frais de courtage se paient…',
        'deux fois : à l’achat et à la vente',
        'une seule fois, à l’achat',
        'seulement si l’opération est gagnante',
        'Chaque ordre exécuté peut être facturé : l’aller-retour en comprend deux.',
      ),
      ask(
        rng,
        `Avec des frais de ${fmt(feePct)} % par ordre, le cours doit monter d’environ…`,
        `${fmt(breakEvenPct)} % pour couvrir l’aller-retour`,
        `${fmt(feePct)} % pour couvrir l’aller-retour`,
        '0 %, car les frais sont déjà inclus dans le prix',
        'Les frais sont payés à l’achat et à la vente : le seuil vaut environ deux fois le taux par ordre.',
      ),
      ask(
        rng,
        'Pourquoi les stratégies très fréquentes sont-elles plus sensibles aux frais ?',
        'Parce que chaque aller-retour paie des frais qui s’accumulent vite',
        'Parce que le spread disparaît sur les ordres fréquents',
        'Parce que les impôts augmentent avec la fréquence',
        'Multiplier les transactions multiplie aussi les coûts fixes et proportionnels.',
      ),
      ask(
        rng,
        'Si vous négociez un montant deux fois plus grand avec les mêmes frais en pourcentage, les frais en euros…',
        'doublent',
        'restent identiques',
        'sont divisés par deux',
        'Des frais proportionnels évoluent avec le montant : deux fois plus de montant donne deux fois plus de frais.',
      ),
    ],
    summary: [
      'Un aller-retour paie des frais à l’achat et à la vente.',
      'Le seuil de rentabilité augmente avec le taux de frais.',
      `Ici : ${fmt(amount, 0)} € engagés, ${fmt(total)} € de frais au total.`,
    ],
    keyTerms: [glossaryTerm('Frais de courtage'), glossaryTerm('Seuil de rentabilité'), glossaryTerm('Résultat net')],
  };
}

/** 7. Prix moyen pondéré après un renforcement. */
function averagePriceLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const qty1 = randInt(rng, 2, 30);
  const price1 = round(randInt(rng, 30, 180) + pick(rng, [0, 0.5]), 2);
  const qty2 = randInt(rng, 3, 25);
  const price2 = round(Math.max(5, price1 - pick(rng, [4, 6, 8, 10, 12, 15, 20])), 2);
  const totalCost = round(qty1 * price1 + qty2 * price2, 2);
  const totalQty = qty1 + qty2;
  const average = round(totalCost / totalQty, 2);
  const firstCost = round(qty1 * price1, 2);
  const secondCost = round(qty2 * price2, 2);

  return {
    title: `Prix moyen n° ${n} : ${qty1} actions à ${fmt(price1)} € + ${qty2} à ${fmt(price2)} €`,
    shortDescription: 'Calculer le prix moyen pondéré d’une position après un achat supplémentaire.',
    durationMinutes: 4,
    intro:
      'Quand vous achetez le même actif à deux prix différents, le prix moyen de votre position n’est pas la moyenne simple des deux prix : il dépend des quantités achetées à chacun. On parle de prix moyen pondéré.',
    sections: [
      {
        title: 'La moyenne pondérée par les quantités',
        body: [
          `Premier achat : ${qty1} actions à ${fmt(price1)} €, soit ${fmt(firstCost)} €. Second achat : ${qty2} actions à ${fmt(price2)} €, soit ${fmt(secondCost)} €.`,
          'Pour obtenir le prix moyen, on additionne les montants investis, puis on divise par le nombre total d’actions détenues.',
        ],
        bullets: [
          'Montant total = quantité 1 × prix 1 + quantité 2 × prix 2.',
          'Quantité totale = quantité 1 + quantité 2.',
          'Prix moyen = montant total ÷ quantité totale.',
        ],
      },
      {
        title: 'Renforcer sans se tromper',
        body: [
          'Renforcer une position en baisse fait baisser le prix moyen, mais augmente aussi le montant exposé à l’actif. Un prix moyen plus bas ne réduit pas le risque : il faut le décider dans le cadre d’un plan.',
          'Renforcer une position gagnante produit l’effet inverse sur le prix moyen tout en augmentant l’exposition. Dans les deux cas, le calcul précède la décision.',
        ],
      },
    ],
    example: {
      title: 'Exemple : 10 actions à 50 € puis 10 actions à 40 €',
      body: [
        'Montant total : 10 × 50 + 10 × 40 = 900 €. Quantité totale : 20 actions.',
        'Prix moyen : 900 ÷ 20 = 45 €. La moyenne simple des deux prix (50 et 40) donne le même résultat ici uniquement parce que les quantités sont égales.',
      ],
      takeaway: 'Avec des quantités différentes, seule la moyenne pondérée donne le vrai coût de la position.',
    },
    exercise: num(
      `Vous détenez ${qty1} actions achetées à ${fmt(price1)} € et vous en achetez ${qty2} de plus à ${fmt(price2)} €. Quel est le prix moyen pondéré de votre position (arrondi au centime) ?`,
      '€',
      average,
      'Montant total ÷ nombre total d’actions.',
      `(${qty1} × ${fmt(price1)} + ${qty2} × ${fmt(price2)}) ÷ ${totalQty} = ${fmt(totalCost)} ÷ ${totalQty} = ${fmt(average)} €.`,
      0.02,
    ),
    quiz: [
      ask(
        rng,
        'Comment calcule-t-on le prix moyen pondéré après deux achats ?',
        '(Quantité 1 × prix 1 + quantité 2 × prix 2) ÷ quantité totale',
        '(Prix 1 + prix 2) ÷ 2',
        'Quantité totale × prix moyen',
        'On divise le montant total investi par le nombre total d’actions.',
      ),
      ask(
        rng,
        'Renforcer une position en baisse fait baisser le prix moyen. Que se passe-t-il pour le risque total ?',
        'Il augmente, car l’exposition à l’actif est plus grande',
        'Il diminue automatiquement puisque le prix moyen baisse',
        'Il reste identique car le prix moyen compense',
        'Un prix moyen plus bas n’efface pas le risque : la somme investie sur l’actif a augmenté.',
      ),
      ask(
        rng,
        'Acheter 10 actions à 50 € puis 10 actions à 40 € donne un prix moyen de…',
        '45 €',
        '42,50 €',
        '90 €',
        '(10 × 50 + 10 × 40) ÷ 20 = 900 ÷ 20 = 45 €.',
      ),
      ask(
        rng,
        'Pourquoi calculer son prix moyen après un renforcement ?',
        'Pour connaître son coût réel et mesurer correctement la performance de la position',
        'Pour garantir que le prix va remonter',
        'Pour supprimer le risque de baisse',
        'Le prix moyen sert de référence pour juger le résultat de la position, pas à prédire le marché.',
      ),
    ],
    summary: [
      'Prix moyen = montant total investi ÷ quantité totale d’actions.',
      'Une moyenne pondérée tient compte des quantités, pas seulement des prix.',
      'Renforcer augmente l’exposition : il faut le décider dans un plan.',
    ],
    keyTerms: [glossaryTerm('Prix moyen pondéré'), glossaryTerm('Renforcement'), glossaryTerm('Moyenne à la baisse')],
  };
}

/** 8. Espérance mathématique d'une stratégie. */
function expectancyLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const winRate = pick(rng, [25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75]);
  const gain = pick(rng, [60, 80, 100, 120, 150, 180, 200, 250, 300]);
  const loss = pick(rng, [40, 50, 60, 80, 100, 120]);
  const p = winRate / 100;
  const expectancy = round(p * gain - (1 - p) * loss, 2);
  const over100 = round(expectancy * 100, 2);
  const exampleEv = round(0.4 * 150 - 0.6 * 80, 2);

  return {
    title: `Espérance n° ${n} : ${winRate} % de réussite, gain ${fmt(gain)} €, perte ${fmt(loss)} €`,
    shortDescription: 'Calculer le gain ou la perte moyenne attendue par opération.',
    durationMinutes: 5,
    intro:
      'Une stratégie ne se résume pas à son taux de réussite. Ce qui compte, c’est le résultat moyen par opération : l’espérance mathématique. Elle combine la fréquence des gains, leur montant moyen et le montant moyen des pertes.',
    sections: [
      {
        title: 'La formule de l’espérance',
        body: [
          `Ici, ${winRate} % des opérations gagnent ${fmt(gain)} € en moyenne et ${100 - winRate} % perdent ${fmt(loss)} € en moyenne. L’espérance vaut : (${winRate} ÷ 100) × ${fmt(gain)} − (${100 - winRate} ÷ 100) × ${fmt(loss)}.`,
          'Le résultat s’interprète comme le gain moyen par opération si la stratégie est répétée un grand nombre de fois dans les mêmes conditions.',
        ],
        bullets: [
          'Espérance = taux de réussite × gain moyen − taux de perte × perte moyenne.',
          'Une espérance positive ne garantit pas chaque opération.',
          'Sur 100 opérations, le résultat attendu vaut environ 100 × espérance.',
        ],
      },
      {
        title: 'Lire l’espérance sans se raconter d’histoires',
        body: [
          'Une espérance positive calculée sur quelques trades n’est qu’une estimation : il faut un échantillon suffisant pour juger une stratégie. Un petit nombre d’opérations peut donner l’illusion d’un avantage ou d’un échec.',
          'Les frais, le spread et le glissement réduisent le gain moyen et augmentent la perte moyenne : l’espérance réelle est toujours un peu plus basse que l’espérance théorique.',
        ],
      },
    ],
    example: {
      title: 'Exemple : 40 % de réussite, gain moyen 150 €, perte moyenne 80 €',
      body: [
        `Espérance = 0,4 × 150 − 0,6 × 80 = 60 − 48 = ${fmt(exampleEv)} € par opération.`,
        'Sur 100 opérations, le résultat moyen attendu serait d’environ 1 200 €, avec des écarts importants d’une série à l’autre.',
      ],
      takeaway: 'On peut gagner avec moins d’une opération sur deux si les gains moyens dépassent les pertes moyennes.',
    },
    exercise: num(
      `Une stratégie réussit ${winRate} % du temps avec un gain moyen de ${fmt(gain)} € et une perte moyenne de ${fmt(loss)} €. Quelle est son espérance par opération (arrondie au centime) ?`,
      '€',
      expectancy,
      'Espérance = (taux de réussite ÷ 100) × gain moyen − (taux de perte ÷ 100) × perte moyenne.',
      `${fmt(winRate / 100, 2)} × ${fmt(gain)} − ${fmt((100 - winRate) / 100, 2)} × ${fmt(loss)} = ${fmt(expectancy)} €. Sur 100 opérations, le résultat attendu serait d’environ ${fmt(over100)} €.`,
      0.05,
    ),
    quiz: [
      ask(
        rng,
        'Quelle formule donne l’espérance mathématique par opération ?',
        'Taux de réussite × gain moyen − taux de perte × perte moyenne',
        'Taux de réussite × gain moyen + taux de perte × perte moyenne',
        'Gain moyen ÷ perte moyenne',
        'On pondère chaque issue par sa probabilité, puis on additionne gains et pertes.',
      ),
      ask(
        rng,
        'Une espérance positive garantit-elle de gagner sur les 10 prochaines opérations ?',
        'Non, elle décrit une moyenne sur un grand nombre d’opérations',
        'Oui, chaque opération est alors gagnante',
        'Oui, si le ratio est supérieur à 1',
        'L’espérance est une moyenne de long terme : une série de pertes reste possible.',
      ),
      ask(
        rng,
        'Que devient l’espérance si les frais et le spread augmentent ?',
        'Elle diminue, car chaque opération coûte davantage',
        'Elle augmente, car le marché est plus actif',
        'Elle reste identique, car les frais sont fixes',
        'Les coûts réduisent le gain net et augmentent la perte nette : l’espérance baisse.',
      ),
      ask(
        rng,
        'Avec 40 % de réussite, 150 € de gain moyen et 80 € de perte moyenne, l’espérance par opération est…',
        `${fmt(exampleEv)} €`,
        `${fmt(round(-exampleEv, 2))} €`,
        '60 €',
        '0,4 × 150 − 0,6 × 80 = 60 − 48 = 12 €.',
      ),
    ],
    summary: [
      'Espérance = taux de réussite × gain moyen − taux de perte × perte moyenne.',
      'Un taux de réussite faible peut être rentable si les gains moyens sont grands.',
      'Les frais baissent l’espérance et un petit échantillon ne prouve rien.',
    ],
    keyTerms: [glossaryTerm('Espérance mathématique'), glossaryTerm('Gain moyen'), glossaryTerm('Perte moyenne')],
  };
}

/** 9. Effet de levier : variation du sous-jacent et perte en pourcentage. */
function leverageLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const leverage = pick(rng, [2, 3, 5, 10]);
  const move = pick(rng, [0.5, 1, 2, 3, 4, 5, 6, 8]);
  const lossPct = round(leverage * move, 2);
  const gainPct = lossPct;
  const doubleLoss = round(leverage * move * 2, 2);

  return {
    title: `Effet de levier n° ${n} : levier ${leverage}×, baisse de ${fmt(move)} %`,
    shortDescription: `Mesurer l’impact d’une baisse de ${fmt(move)} % sur un capital engagé avec un levier de ${leverage}.`,
    durationMinutes: 4,
    intro:
      'L’effet de levier permet de contrôler une exposition plus grande que le capital engagé. Il amplifie chaque variation dans les deux sens : un mouvement modeste du sous-jacent peut produire un gain ou une perte importante sur la marge.',
    sections: [
      {
        title: 'Variation du sous-jacent, variation du capital',
        body: [
          `Avec un levier de ${leverage}, chaque variation de 1 % du sous-jacent correspond à une variation de ${leverage} % du capital engagé. Une baisse de ${fmt(move)} % du sous-jacent représente donc ${leverage} × ${fmt(move)} = ${fmt(lossPct)} % de perte sur ce capital.`,
          `Le mécanisme est symétrique : la même hausse de ${fmt(move)} % donnerait ${fmt(gainPct)} % de gain, avant intérêts et frais.`,
        ],
        bullets: [
          'Variation du capital engagé = levier × variation du sous-jacent.',
          'Le levier amplifie les gains comme les pertes.',
          'Une variation défavorable trop forte peut consommer toute la marge.',
        ],
      },
      {
        title: 'Le risque de liquidation',
        body: [
          'Quand la marge ne suffit plus à couvrir les pertes latentes, le courtier peut fermer la position : c’est l’appel de marge, suivi d’une liquidation si rien n’est ajouté. La perte peut alors approcher la totalité du capital engagé.',
          'Plus le levier est élevé, plus la marge de sécurité est mince. Un stop-loss et une exposition modérée restent les premières protections.',
        ],
      },
    ],
    example: {
      title: `Exemple : levier ${leverage} et baisse de ${fmt(move)} %`,
      body: [
        `Avec un levier de ${leverage}, une baisse de ${fmt(move)} % du sous-jacent efface ${leverage} × ${fmt(move)} = ${fmt(lossPct)} % du capital engagé.`,
        `Si la baisse atteignait ${fmt(move * 2)} %, la perte monterait à ${fmt(doubleLoss)} % du capital : au-delà de 100 %, la position serait liquidée avant tout rebond éventuel.`,
      ],
      takeaway: 'Le levier ne crée pas de rendement : il amplifie le risque d’un mouvement déjà présent.',
    },
    exercise: num(
      `Avec un effet de levier de ${leverage}, quelle est la perte en pourcentage du capital engagé si le sous-jacent baisse de ${fmt(move)} % (arrondie au dixième) ?`,
      '%',
      lossPct,
      'Perte en % du capital engagé = levier × variation du sous-jacent.',
      `${leverage} × ${fmt(move)} = ${fmt(lossPct)} % de perte sur le capital engagé.`,
      0.1,
    ),
    quiz: [
      ask(
        rng,
        'Avec un levier de 10, une baisse de 5 % du sous-jacent représente une perte de…',
        '50 % du capital engagé',
        '5 % du capital engagé',
        '15 % du capital engagé',
        'Le levier multiplie la variation : 10 × 5 % = 50 %.',
      ),
      ask(
        rng,
        'Pourquoi le levier peut-il mener à la liquidation ?',
        'Parce qu’une variation défavorable peut effacer la marge avant un rebond',
        'Parce que le courtier augmente toujours les frais',
        'Parce que les prix ne peuvent pas monter',
        'Quand la marge ne couvre plus les pertes latentes, la position est fermée d’office.',
      ),
      ask(
        rng,
        'L’effet de levier amplifie les gains et les pertes…',
        'dans les mêmes proportions',
        'mais amplifie seulement les pertes',
        'mais ne change pas le risque',
        'Chaque variation du sous-jacent est multipliée par le levier, à la hausse comme à la baisse.',
      ),
      ask(
        rng,
        'Quelle pratique limite le risque de liquidation ?',
        'Utiliser un levier faible et placer un stop-loss',
        'Augmenter le levier quand la volatilité monte',
        'Retirer le stop-loss pour éviter d’être sorti trop tôt',
        'Moins de levier laisse plus de marge avant la liquidation ; le stop plafonne la perte.',
      ),
    ],
    summary: [
      `Avec un levier de ${leverage}, une variation de ${fmt(move)} % du sous-jacent donne ${fmt(lossPct)} % de variation sur le capital engagé.`,
      'Le levier amplifie les gains et les pertes de la même façon.',
      'Un levier élevé réduit la marge de sécurité et rapproche la liquidation.',
    ],
    keyTerms: [glossaryTerm('Effet de levier'), glossaryTerm('Marge'), glossaryTerm('Appel de marge')],
  };
}

/** 10. PER : cours de l'action et bénéfice par action. */
function perLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const price = pick(rng, [18, 24, 32, 45, 60, 75, 90, 110, 140, 180, 240, 320]);
  const eps = pick(rng, [0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8]);
  const per = round(price / eps, 1);
  const epsUp = round(eps * 1.25, 2);
  const perUp = round(price / epsUp, 1);

  return {
    title: `PER n° ${n} : action à ${fmt(price)} €, BPA ${fmt(eps)} €`,
    shortDescription: 'Calculer le PER d’une action et comprendre ce que ce chiffre raconte.',
    durationMinutes: 4,
    intro:
      'Le PER, ou rapport cours/bénéfice, indique combien de fois les bénéfices annuels d’une entreprise sont payés par le cours de son action. C’est un outil de comparaison utile, à condition de ne pas le lire seul.',
    sections: [
      {
        title: 'Deux chiffres, un rapport',
        body: [
          `Ici, l’action cote ${fmt(price)} € et le bénéfice par action (BPA) est de ${fmt(eps)} €. Le PER se calcule en divisant le cours par le BPA : ${fmt(price)} ÷ ${fmt(eps)}.`,
          'Un PER de 20 signifie que l’investisseur paie 20 fois le bénéfice annuel par action. Plus le PER est élevé, plus le marché attend de croissance pour justifier le prix.',
        ],
        bullets: [
          'PER = cours de l’action ÷ bénéfice par action.',
          'BPA = bénéfice net ÷ nombre d’actions.',
          'Un PER élevé traduit des attentes de croissance fortes.',
        ],
      },
      {
        title: 'Comparer avant de conclure',
        body: [
          'Un PER bas n’est pas forcément une bonne affaire : il peut signaler une activité en déclin, une dette lourde ou une méfiance du marché. Un PER élevé n’est pas forcément excessif s’il accompagne une croissance rapide et durable.',
          'On compare donc le PER à ceux des concurrents, à son propre historique et à la qualité des bénéfices avant de juger.',
        ],
      },
    ],
    example: {
      title: 'Exemple : action à 90 €, BPA de 3 €',
      body: [
        'PER = 90 ÷ 3 = 30. Le marché paie 30 fois les bénéfices actuels.',
        'Si le bénéfice par action monte à 4 € sans que le cours change, le PER tombe à 90 ÷ 4 = 22,5 : l’action devient moins chère en proportion des bénéfices.',
      ],
      takeaway: 'Le PER se lit comme une comparaison, jamais comme un verdict isolé.',
    },
    exercise: num(
      `Une action cote ${fmt(price)} € et son bénéfice par action est de ${fmt(eps)} €. Quel est son PER (arrondi au dixième) ?`,
      '×',
      per,
      'PER = cours de l’action ÷ bénéfice par action.',
      `${fmt(price)} ÷ ${fmt(eps)} = ${fmt(per)} fois les bénéfices.`,
      0.1,
    ),
    quiz: [
      ask(
        rng,
        'Comment calcule-t-on le PER ?',
        'Cours de l’action ÷ bénéfice par action',
        'Bénéfice par action ÷ cours de l’action',
        'Cours de l’action × nombre d’actions',
        'Le PER divise le prix de l’action par le bénéfice net par action.',
      ),
      ask(
        rng,
        'Un PER élevé signifie-t-il toujours que l’action est chère ?',
        'Non : il peut refléter des attentes de croissance forte, à vérifier',
        'Oui, au-dessus de 20 l’action est toujours surévaluée',
        'Non, le PER ne dit rien sur le prix',
        'Le PER dépend des attentes du marché : une croissance forte peut justifier un multiple élevé.',
      ),
      ask(
        rng,
        'Deux entreprises du même secteur affichent un PER de 12 et de 30. Que peut-on dire ?',
        'La première est valorisée moins cher par le marché, à comparer avec sa croissance et ses risques',
        'La seconde est toujours une meilleure affaire',
        'La première est toujours en faillite',
        'Un PER plus bas se paie moins cher, mais il faut vérifier pourquoi le marché est si prudent.',
      ),
      ask(
        rng,
        'Si le bénéfice par action augmente à cours constant, le PER…',
        'diminue',
        'augmente',
        'ne change pas',
        'À cours fixe, un bénéfice par action plus grand donne un PER plus petit.',
      ),
    ],
    summary: [
      'PER = cours ÷ bénéfice par action.',
      'Un PER élevé traduit des attentes de croissance ; un PER bas peut signaler un problème.',
      `Si le BPA monte à ${fmt(epsUp)} € à cours constant, le PER tombe à ${fmt(perUp)}.`,
    ],
    keyTerms: [glossaryTerm('PER'), glossaryTerm('BPA'), glossaryTerm('Valorisation')],
  };
}

/** 11. Rendement du dividende. */
function dividendLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const price = pick(rng, [20, 30, 40, 50, 65, 80, 100, 125, 150, 200]);
  const targetYield = pick(rng, [1.2, 1.8, 2.4, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8]);
  const dividend = round((price * targetYield) / 100, 2);
  const yieldPct = round((dividend / price) * 100, 1);
  const cheaper = round(price * 0.8, 2);
  const newYield = round((dividend / cheaper) * 100, 1);

  return {
    title: `Rendement du dividende n° ${n} : action à ${fmt(price)} €, dividende ${fmt(dividend)} €`,
    shortDescription: 'Calculer le rendement du dividende d’une action et repérer ses limites.',
    durationMinutes: 4,
    intro:
      'Le rendement du dividende rapporte le dividende annuel au cours de l’action. Il donne une idée du revenu qu’un actionnaire peut attendre, mais un rendement élevé cache parfois un risque que le chiffre seul ne montre pas.',
    sections: [
      {
        title: 'Calculer le rendement',
        body: [
          `Une action qui cote ${fmt(price)} € et verse ${fmt(dividend)} € de dividende par an offre un rendement de ${fmt(dividend)} ÷ ${fmt(price)} × 100.`,
          'Le rendement total d’un actionnaire ne se limite pas au dividende : il additionne aussi la variation du cours. Une action peut verser un beau dividende tout en baissant fortement.',
        ],
        bullets: [
          'Rendement du dividende = dividende annuel ÷ cours × 100.',
          'Rendement total = variation du cours + dividendes reçus.',
          'Le dividende n’est jamais garanti : l’entreprise peut le réduire ou l’annuler.',
        ],
      },
      {
        title: 'Pourquoi un rendement très élevé doit interroger',
        body: [
          'Un rendement anormalement élevé apparaît souvent parce que le cours a chuté, ou parce que le dividende versé était exceptionnel. Il peut aussi précéder une baisse du dividende.',
          'Mieux vaut vérifier la régularité des dividendes passés, la solidité du bilan et la part des bénéfices distribuée avant de se fier au seul pourcentage.',
        ],
      },
    ],
    example: {
      title: `Exemple : action à ${fmt(price)} €, dividende de ${fmt(dividend)} €`,
      body: [
        `Rendement = ${fmt(dividend)} ÷ ${fmt(price)} × 100 = ${fmt(yieldPct)} %.`,
        `Si le cours baisse de 20 % pour passer à ${fmt(cheaper)} € sans changement du dividende, le rendement affiché monte à ${fmt(newYield)} % : le revenu est le même, mais le risque a augmenté.`,
      ],
      takeaway: 'Le rendement affiché bouge avec le cours : un chiffre plus haut ne signifie pas un meilleur investissement.',
    },
    exercise: num(
      `Une action cote ${fmt(price)} € et verse un dividende annuel de ${fmt(dividend)} €. Quel est son rendement du dividende (arrondi au dixième) ?`,
      '%',
      yieldPct,
      'Rendement = dividende annuel ÷ cours de l’action × 100.',
      `${fmt(dividend)} ÷ ${fmt(price)} × 100 = ${fmt(yieldPct)} %.`,
      0.1,
    ),
    quiz: [
      ask(
        rng,
        'Comment calcule-t-on le rendement du dividende ?',
        'Dividende annuel ÷ cours de l’action × 100',
        'Cours de l’action ÷ dividende annuel × 100',
        'Dividende × cours ÷ 100',
        'On rapporte le dividende versé au prix payé pour l’action.',
      ),
      ask(
        rng,
        'Un rendement du dividende de 9 % est-il forcément meilleur qu’un rendement de 3 % ?',
        'Non : un rendement très élevé peut signaler une baisse du cours ou un dividende menacé',
        'Oui, le rendement le plus élevé est toujours le meilleur choix',
        'Oui, car le dividende est garanti par l’entreprise',
        'Le rendement monte quand le cours baisse : un chiffre élevé peut être un signal de risque.',
      ),
      ask(
        rng,
        'Si le cours baisse de 20 % et que le dividende reste identique, le rendement…',
        'augmente',
        'diminue',
        'ne change pas',
        'Le même dividende rapporté à un cours plus bas donne un pourcentage plus élevé.',
      ),
      ask(
        rng,
        'Le rendement total d’une action comprend…',
        'la variation du cours et les dividendes reçus',
        'uniquement les dividendes',
        'uniquement la variation du cours',
        'Le rendement total combine le gain en capital et les revenus distribués.',
      ),
    ],
    summary: [
      'Rendement du dividende = dividende annuel ÷ cours × 100.',
      'Le rendement monte quand le cours baisse, sans que le revenu augmente.',
      'Le rendement total inclut aussi la variation du cours.',
    ],
    keyTerms: [glossaryTerm('Dividende'), glossaryTerm('Rendement total'), glossaryTerm('Rendement')],
  };
}

/** 12. Distance au stop en pourcentage. */
function stopDistanceLesson(rng: Rng, roundIndex: number): Draft {
  const n = roundIndex + 1;
  const entry = round(randInt(rng, 26, 260) + pick(rng, [0, 0.5]), 2);
  const distance = pick(rng, [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]);
  const stop = round(entry - distance, 2);
  const stopPct = round((distance / entry) * 100, 2);

  return {
    title: `Distance au stop n° ${n} : entrée ${fmt(entry)} €, stop ${fmt(stop)} €`,
    shortDescription: 'Convertir la distance entre l’entrée et le stop-loss en pourcentage du prix.',
    durationMinutes: 4,
    intro:
      'La distance au stop-loss se mesure en euros, mais on la convertit souvent en pourcentage du prix d’entrée. Ce pourcentage permet de comparer des actifs de prix très différents et de relier le stop à la taille de position.',
    sections: [
      {
        title: 'Du prix au pourcentage',
        body: [
          `Ici, l’entrée est prévue à ${fmt(entry)} € et le stop-loss à ${fmt(stop)} €, soit une distance de ${fmt(distance)} € par action.`,
          'Pour obtenir la distance en pourcentage, on divise cette distance par le prix d’entrée, puis on multiplie par 100 : (entrée − stop) ÷ entrée × 100.',
        ],
        bullets: [
          'Distance en € = prix d’entrée − niveau du stop.',
          'Distance en % = distance en € ÷ prix d’entrée × 100.',
          'Un stop plus éloigné en pourcentage réduit la taille de position à risque constant.',
        ],
      },
      {
        title: 'Adapter le stop à l’actif',
        body: [
          'Un actif volatil bouge de plusieurs pourcents par jour : un stop trop proche serait touché par le bruit normal du marché. À l’inverse, un stop très large sur un actif calme augmente inutilement la perte acceptée.',
          'La distance en pourcentage se choisit selon la volatilité et le niveau technique d’invalidation, pas selon une habitude unique.',
        ],
      },
    ],
    example: {
      title: 'Exemple : entrée à 50 €, stop à 48,50 €',
      body: [
        'Distance : 50 − 48,50 = 1,50 € par action.',
        'Distance en pourcentage : 1,50 ÷ 50 × 100 = 3 %. Si le stop est touché, chaque action perd 3 % de sa valeur d’achat.',
      ],
      takeaway: 'Exprimer le stop en pourcentage permet de comparer les risques et de calculer la quantité.',
    },
    exercise: num(
      `Une action est achetée ${fmt(entry)} € avec un stop-loss placé à ${fmt(stop)} €. Quelle est la distance au stop en pourcentage du prix d’entrée (arrondie au centième) ?`,
      '%',
      stopPct,
      'Distance en % = (entrée − stop) ÷ entrée × 100.',
      `(${fmt(entry)} − ${fmt(stop)}) ÷ ${fmt(entry)} × 100 = ${fmt(distance)} ÷ ${fmt(entry)} × 100 = ${fmt(stopPct)} %.`,
      0.05,
    ),
    quiz: [
      ask(
        rng,
        'Comment calcule-t-on la distance au stop en pourcentage ?',
        '(Entrée − stop) ÷ entrée × 100',
        '(Entrée − stop) ÷ stop × 100',
        '(Stop ÷ entrée) × 100',
        'On rapporte l’écart entre l’entrée et le stop au prix d’entrée.',
      ),
      ask(
        rng,
        'Avec un risque en euros constant, un stop à 5 % au lieu de 2 % permet d’acheter…',
        'moins d’actions, car chaque action risque davantage',
        'plus d’actions, car le stop est plus loin',
        'la même quantité, car le risque en euros ne change pas',
        'Chaque action perd davantage si le stop est touché : la quantité doit diminuer pour garder le même risque total.',
      ),
      ask(
        rng,
        'Sur un actif très volatil, un stop trop proche du prix…',
        'risque d’être touché par le bruit normal du marché',
        'garantit une meilleure exécution',
        'supprime le risque de perte',
        'Les mouvements aléatoires peuvent atteindre un stop très serré avant que la tendance attendue ne se développe.',
      ),
      ask(
        rng,
        'La distance au stop se mesure entre…',
        'le prix d’entrée et le niveau du stop-loss',
        'le prix d’entrée et l’objectif',
        'le plus haut et le plus bas de la journée',
        'C’est l’écart entre le prix auquel on entre et le niveau qui invalide l’opération.',
      ),
    ],
    summary: [
      'Distance en % = (entrée − stop) ÷ entrée × 100.',
      'Plus la distance en % est grande, plus la quantité achetée est petite à risque égal.',
      'La distance s’adapte à la volatilité et au niveau technique d’invalidation.',
    ],
    keyTerms: [glossaryTerm('Distance au stop'), glossaryTerm('Stop-loss'), glossaryTerm('Volatilité')],
  };
}

// ── Notions sous différents angles ──────────────────────────────────────────

interface ConceptAngle {
  title: (term: string, suffix: string) => string;
  short: (concept: InfiniteConcept) => string;
  intro: (concept: InfiniteConcept) => string;
  sections: (concept: InfiniteConcept) => LessonSection[];
  takeaway: (concept: InfiniteConcept) => string;
}

const CONCEPT_ANGLES: ConceptAngle[] = [
  {
    title: (term, suffix) => `Comprendre : ${term}${suffix}`,
    short: (c) => `Découvrir « ${c.term} » : définition, utilité et usage concret.`,
    intro: (c) =>
      `« ${c.term} » est une notion clé en ${c.domain}. Voici ce qu’elle signifie, pourquoi elle compte et comment l’utiliser sans erreur.`,
    sections: (c) => [
      { title: 'La définition', body: [c.definition, c.why] },
      { title: 'Comment l’utiliser', body: [c.how, `Exemple : ${c.example}`] },
    ],
    takeaway: (c) => c.why,
  },
  {
    title: (term, suffix) => `Piège à éviter : ${term}${suffix}`,
    short: (c) => `Repérer l’erreur fréquente autour de « ${c.term} » et savoir l’éviter.`,
    intro: (c) =>
      `Une notion comprise à moitié peut coûter cher. Voici l’erreur fréquente autour de « ${c.term} » et comment la repérer avant qu’il ne soit trop tard.`,
    sections: (c) => [
      { title: 'Ce que dit la notion', body: [c.definition, c.why] },
      { title: 'L’erreur fréquente', body: [`Erreur fréquente : ${c.mistake}`, c.how] },
    ],
    takeaway: (c) => `Erreur à éviter : ${c.mistake}`,
  },
  {
    title: (term, suffix) => `Cas pratique : ${term}${suffix}`,
    short: (c) => `Voir « ${c.term} » à l’œuvre dans une situation concrète.`,
    intro: (c) =>
      `La théorie s’éclaire par l’exemple. Ce cas concret montre comment « ${c.term} » intervient dans une décision réelle.`,
    sections: (c) => [
      { title: 'La situation', body: [c.example] },
      { title: 'Ce que la notion change', body: [c.definition, c.how, `À éviter : ${c.mistake}`] },
    ],
    takeaway: (c) => c.how,
  },
  {
    title: (term, suffix) => `Réflexes : ${term}${suffix}`,
    short: (c) => `Les bons réflexes à garder en tête avec « ${c.term} ».`,
    intro: (c) =>
      `Que faire, concrètement, avec « ${c.term} » ? Voici les réflexes à garder en tête avant d’agir.`,
    sections: (c) => [
      { title: 'Les bons réflexes', body: [c.how], bullets: [c.definition, c.why] },
      { title: 'Le piège à connaître', body: [c.mistake, c.example] },
    ],
    takeaway: (c) => c.how,
  },
  {
    title: (term, suffix) => `${term} : l’essentiel${suffix}`,
    short: (c) => `L’essentiel de « ${c.term} » en quelques minutes.`,
    intro: (c) => `En quelques minutes, l’essentiel de « ${c.term} » : définition, utilité et piège courant.`,
    sections: (c) => [
      { title: 'En une phrase', body: [c.definition] },
      { title: 'Pourquoi c’est important', body: [c.why, c.how, `Exemple : ${c.example}`] },
    ],
    takeaway: (c) => c.definition,
  },
  {
    title: (term, suffix) => `Vérifier ses acquis : ${term}${suffix}`,
    short: (c) => `Réviser « ${c.term} » et tester sa compréhension.`,
    intro: (c) =>
      `Une révision structurée de « ${c.term} » pour vérifier que la notion est vraiment acquise avant de passer à la suite.`,
    sections: (c) => [
      { title: 'Rappel', body: [c.definition, c.why] },
      { title: 'Application et vigilance', body: [c.how, `Exemple : ${c.example}`, `Attention : ${c.mistake}`] },
    ],
    takeaway: (c) => c.why,
  },
  {
    title: (term, suffix) => `${term} en situation : que décider ?${suffix}`,
    short: (c) => `Utiliser « ${c.term} » pour prendre une décision face à une situation concrète.`,
    intro: (c) =>
      `Face à une situation concrète, comment « ${c.term} » aide-t-il à décider ? Ce cas guidé montre le raisonnement.`,
    sections: (c) => [
      { title: 'La situation', body: [c.example] },
      { title: 'Le raisonnement', body: [c.definition, c.why, c.how] },
    ],
    takeaway: (c) => c.definition,
  },
  {
    title: (term, suffix) => `Mémo : ${term}${suffix}`,
    short: (c) => `Fiche mémo de « ${c.term} » à relire avant une décision.`,
    intro: (c) => `Une fiche mémo sur « ${c.term} » à relire avant une opération, un quiz ou une décision importante.`,
    sections: (c) => [
      { title: 'Définition', body: [c.definition] },
      { title: 'À retenir', body: [c.why, c.how], bullets: [`Erreur à éviter : ${c.mistake}`] },
    ],
    takeaway: (c) => c.how,
  },
];

function conceptDraft(angleIndex: number, roundIndex: number, rng: Rng): Draft {
  const count = INFINITE_CONCEPTS.length;
  const index = roundIndex % count;
  const cycle = Math.floor(roundIndex / count) + 1;
  const suffix = cycle > 1 ? ` — série ${cycle}` : '';
  const concept = INFINITE_CONCEPTS[index];
  const other = (offset: number): InfiniteConcept => INFINITE_CONCEPTS[(index + offset) % count];
  const n1 = other(1);
  const n2 = other(5);
  const n3 = other(7);
  const n4 = other(11);
  const n5 = other(13);
  const n6 = other(17);
  const n7 = other(19);
  const n8 = other(23);
  const angle = CONCEPT_ANGLES[angleIndex];

  return {
    title: angle.title(concept.term, suffix),
    shortDescription: angle.short(concept),
    durationMinutes: 4,
    intro:
      cycle > 1
        ? `${angle.intro(concept)} Série ${cycle} : tu revois la notion sous un autre angle, avec les mêmes fondamentaux.`
        : angle.intro(concept),
    sections: angle.sections(concept),
    example: { title: 'Exemple concret', body: [concept.example], takeaway: angle.takeaway(concept) },
    exercise: ex(
      `Lis cette situation : « ${concept.example} » Quelle notion illustre-t-elle ?`,
      concept.term,
      n1.term,
      n2.term,
      `Il s’agit de « ${concept.term} » : ${concept.definition}`,
      `Exact : cette situation illustre ${concept.term}.`,
      randInt(rng, 0, 2),
    ),
    quiz: [
      ask(
        rng,
        `Parmi ces définitions, laquelle correspond à « ${concept.term} » ?`,
        concept.definition,
        n1.definition,
        n2.definition,
        `« ${concept.term} » : ${concept.definition}`,
      ),
      ask(
        rng,
        `Quelle erreur fréquente la leçon signale-t-elle à propos de « ${concept.term} » ?`,
        concept.mistake,
        n3.mistake,
        n4.mistake,
        `Erreur fréquente : ${concept.mistake}`,
      ),
      ask(
        rng,
        `Quel est le bon réflexe avec « ${concept.term} » ?`,
        concept.how,
        n5.how,
        n6.how,
        `Bon réflexe : ${concept.how}`,
      ),
      ask(
        rng,
        `Pourquoi « ${concept.term} » compte-t-il en ${concept.domain} ?`,
        concept.why,
        n7.why,
        n8.why,
        concept.why,
      ),
    ],
    summary: [
      `${concept.term} : ${concept.definition}`,
      `Pourquoi c’est utile : ${concept.why}`,
      `Erreur à éviter : ${concept.mistake}`,
    ],
    keyTerms: [glossaryTerm(concept.term, concept.definition), glossaryTerm(concept.keyTerm)],
  };
}

// ── Assemblage, cache et API publique ───────────────────────────────────────

const NUMERIC_TEMPLATES: NumericTemplate[] = [
  positionSizeLesson,
  riskRewardLesson,
  breakEvenLesson,
  recoveryLesson,
  compoundLesson,
  roundTripFeesLesson,
  averagePriceLesson,
  expectancyLesson,
  leverageLesson,
  perLesson,
  dividendLesson,
  stopDistanceLesson,
];

const TEMPLATE_COUNT = NUMERIC_TEMPLATES.length + CONCEPT_ANGLES.length;
const MAX_LESSON_CACHE = 300;
const MAX_META_CACHE = 2000;
const lessonCache = new Map<number, Lesson>();
const metaCache = new Map<number, LessonMeta>();

function generateInfiniteLesson(ordinal: number): Lesson {
  const n = normalizeOrdinal(ordinal);
  const index = n - 1;
  const templateIndex = index % TEMPLATE_COUNT;
  const roundIndex = Math.floor(index / TEMPLATE_COUNT);
  const rng = mulberry32(n * 7919 + roundIndex * 104729 + 17);
  const draft =
    templateIndex < NUMERIC_TEMPLATES.length
      ? NUMERIC_TEMPLATES[templateIndex](rng, roundIndex)
      : conceptDraft(templateIndex - NUMERIC_TEMPLATES.length, roundIndex, rng);
  return lesson({
    id: infiniteLessonId(n),
    moduleId: INFINITE_MODULE_ID,
    title: draft.title,
    shortDescription: draft.shortDescription,
    durationMinutes: draft.durationMinutes,
    intro: draft.intro,
    sections: draft.sections,
    example: draft.example,
    exercise: draft.exercise,
    quiz: draft.quiz,
    summary: draft.summary,
    keyTerms: draft.keyTerms,
  });
}

/** Construit (ou relit) la leçon complète d'ordinal donné. Déterministe et sans limite haute. */
export function buildInfiniteLesson(ordinal: number): Lesson {
  const n = normalizeOrdinal(ordinal);
  const cached = lessonCache.get(n);
  if (cached) return cached;
  const full = generateInfiniteLesson(n);
  if (lessonCache.size >= MAX_LESSON_CACHE) {
    const oldest = lessonCache.keys().next().value;
    if (oldest !== undefined) lessonCache.delete(oldest);
  }
  lessonCache.set(n, full);
  return full;
}

function rememberMeta(n: number, meta: LessonMeta): void {
  if (metaCache.size >= MAX_META_CACHE) {
    const oldest = metaCache.keys().next().value;
    if (oldest !== undefined) metaCache.delete(oldest);
  }
  metaCache.set(n, meta);
}

/** Métadonnées légères d'une leçon générée (mêmes titre et description que la leçon complète). */
export function getInfiniteLessonMeta(ordinal: number): LessonMeta {
  const n = normalizeOrdinal(ordinal);
  const cached = metaCache.get(n);
  if (cached) return cached;
  const full = generateInfiniteLesson(n);
  const meta: LessonMeta = {
    id: full.id,
    moduleId: full.moduleId,
    title: full.title,
    shortDescription: full.shortDescription,
    durationMinutes: full.durationMinutes,
  };
  rememberMeta(n, meta);
  return meta;
}

/** Métadonnées des `count` premières leçons générées (1 à count, sans plafond). */
export function getInfiniteLessonsMeta(count: number): LessonMeta[] {
  const total = Math.max(0, Math.trunc(Number.isFinite(count) ? count : 0));
  const result: LessonMeta[] = [];
  for (let i = 1; i <= total; i += 1) result.push(getInfiniteLessonMeta(i));
  return result;
}

