import { num, q } from '../builders';
import { fr, mulberry32, pct, pick, randInt, round, type DrillBody } from './utils';

const FEE_RATE = 0.001; // 0,10 %

/** Atelier : calculer des frais d'ordre et le seuil de rentabilité. */
export function feesDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const amountEx = randInt(rng, 4, 22) * 100;
  const amountQ = randInt(rng, 7, 39) * 50;
  const feeEx = round(amountEx * FEE_RATE, 2);
  const totalEx = round(amountEx + feeEx, 2);
  const feeQ = round(amountQ * FEE_RATE, 2);
  return {
    intro:
      "Chaque ordre simulé dans TradeLab supporte 0,10 % de frais. Savoir les calculer évite de croire qu’une opération est gagnante alors qu’elle est tout juste à l’équilibre.",
    sections: [
      {
        title: 'Des frais proportionnels',
        body: [
          `Les frais valent 0,10 % du montant brut de l’ordre, soit montant × 0,10 ÷ 100. Sur ${fr(amountEx)} €, ils s’élèvent à ${fr(feeEx)} € et le coût total à ${fr(totalEx)} €.`,
          'À l’achat comme à la vente, les frais s’ajoutent au coût ou se déduisent du produit : ils réduisent toujours le résultat.',
        ],
      },
      {
        title: 'Le seuil de rentabilité',
        body: [
          'Un aller-retour paie deux fois 0,10 %, soit environ 0,20 % du montant engagé. Le cours doit donc monter d’un peu plus de 0,20 % pour que l’opération soit seulement neutre.',
          'Sur une stratégie qui multiplie les allers-retours, ces 0,20 % répétés pèsent davantage que sur un investissement de long terme.',
        ],
        bullets: ['Frais d’un côté = montant × 0,001.', 'Aller-retour ≈ 0,20 % du montant.', 'Le seuil exact tient compte des frais des deux ordres.'],
      },
    ],
    example: {
      title: `Exemple : achat de ${fr(amountEx)} €`,
      body: [
        `Frais d’achat : ${fr(amountEx)} × 0,001 = ${fr(feeEx)} €. Le coût total de la position est donc de ${fr(totalEx)} €, frais inclus.`,
        `Si la position est revendue au même prix, la vente supporte à son tour 0,10 % de frais : le résultat net est négatif d’environ ${pct(0.2, 2)} du montant.`,
      ],
      takeaway: 'Des frais faibles en pourcentage mais certains : sur un aller-retour, ils amputent le résultat.',
    },
    exercise: num(
      `Vous achetez pour ${fr(amountQ)} € d’actions. Quels sont les frais d’achat à 0,10 % (arrondis au centime) ?`,
      '€',
      feeQ,
      `Frais = ${fr(amountQ)} × 0,10 ÷ 100.`,
      `${fr(amountQ)} × 0,001 = ${fr(feeQ)} € de frais.`,
      0.03,
    ),
    quiz: [
      q(
        'Comment calcule-t-on les frais d’un ordre dans TradeLab ?',
        'Montant brut de l’ordre × 0,10 %',
        'Montant brut + 0,10 €',
        'Montant brut ÷ 10',
        'Les frais sont proportionnels au montant : 0,10 %, soit 0,001 fois le montant.',
        0,
      ),
      q(
        'Pour être à l’équilibre après un aller-retour, le cours doit monter d’environ…',
        '0,20 %, pour couvrir les frais des deux ordres',
        '0,10 %, car les frais ne se paient qu’à l’achat',
        '5 %, pour couvrir le spread',
        'Chaque ordre coûte 0,10 % : l’aller-retour coûte donc environ 0,20 % du montant.',
        0,
      ),
    ],
    summary: [
      'Les frais valent 0,10 % du montant de chaque ordre.',
      'Un aller-retour coûte environ 0,20 % : il faut en tenir compte dans le seuil de rentabilité.',
      'Les frais se paient même quand le cours ne bouge pas.',
    ],
    keyTerms: [
      { term: 'Frais de courtage', definition: 'Commission prélevée à chaque ordre exécuté, souvent proportionnelle au montant.' },
      { term: 'Seuil de rentabilité', definition: 'Variation minimale du cours nécessaire pour couvrir tous les frais et ne rien perdre.' },
    ],
  };
}

/** Atelier : calculer la taille d'une position à partir du risque. */
export function sizeDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const capital = randInt(rng, 4, 20) * 500;
  const riskPct = pick(rng, [1, 1.5, 2]);
  const entry = randInt(rng, 25, 120);
  const stopDist = pick(rng, [2, 3, 4, 5, 6]);
  const stop = entry - stopDist;
  const riskAmount = round((capital * riskPct) / 100, 2);
  const quantity = round(riskAmount / stopDist, 2);

  const capitalEx = capital + 2000;
  const riskPctEx = riskPct === 2 ? 1 : 2;
  const entryEx = entry + 15;
  const stopDistEx = stopDist + 1;
  const riskAmountEx = round((capitalEx * riskPctEx) / 100, 2);
  const quantityEx = round(riskAmountEx / stopDistEx, 2);
  return {
    intro:
      'La taille d’une position ne se choisit pas au hasard : elle découle du capital, du risque accepté par opération et de la distance jusqu’au stop-loss.',
    sections: [
      {
        title: 'Risque en euros, puis quantité',
        body: [
          `On fixe d’abord le montant maximal que l’on accepte de perdre : capital × pourcentage de risque. Avec ${fr(capital)} € de capital et ${pct(riskPct, 1)} de risque, cela donne ${fr(riskAmount)} €.`,
          `Ensuite, chaque unité perd la distance entre l’entrée et le stop : ${fr(entry)} − ${fr(stop)} = ${fr(stopDist)} €. La quantité se calcule par risque en euros ÷ distance au stop, soit ${fr(quantity)} unité(s).`,
        ],
      },
      {
        title: 'Pourquoi plafonner le risque par opération',
        body: [
          'Une perte isolée ne doit jamais entamer sérieusement le capital. En limitant chaque opération à 1 ou 2 %, une série de pertes reste supportable et laisse la place à la récupération.',
          'Plus le stop est éloigné, plus la quantité doit être petite : sinon le même pourcentage de risque représenterait un montant trop élevé.',
        ],
        bullets: ['Risque en € = capital × risque %.', 'Quantité = risque en € ÷ distance entrée-stop.', 'Un stop plus large réduit la taille de la position.'],
      },
    ],
    example: {
      title: `Exemple : ${fr(capitalEx)} € de capital à ${pct(riskPctEx, 1)} de risque`,
      body: [
        `Risque maximal : ${fr(capitalEx)} × ${fr(riskPctEx, 1)} % = ${fr(riskAmountEx)} €.`,
        `Entrée à ${fr(entryEx)} €, stop à ${fr(entryEx - stopDistEx)} € : distance de ${fr(stopDistEx)} € par unité. Quantité = ${fr(riskAmountEx)} ÷ ${fr(stopDistEx)} = ${fr(quantityEx)} unité(s).`,
      ],
      takeaway: 'On calcule la quantité à partir du risque en euros, jamais l’inverse.',
    },
    exercise: num(
      `Capital de ${fr(capital)} €, risque de ${pct(riskPct, 1)} par opération. Achat à ${fr(entry)} €, stop-loss à ${fr(stop)} €. Quelle quantité acheter (arrondie au centième) ?`,
      'unités',
      quantity,
      `Risque en euros = ${fr(capital)} × ${fr(riskPct, 1)} ÷ 100. Distance au stop = ${fr(entry)} − ${fr(stop)}.`,
      `Risque accepté : ${fr(riskAmount)} €. Distance au stop : ${fr(stopDist)} €. Quantité = ${fr(riskAmount)} ÷ ${fr(stopDist)} = ${fr(quantity)} unité(s).`,
      0.03,
    ),
    quiz: [
      q(
        'Quelle est la bonne formule de la taille de position ?',
        'Capital × risque % ÷ distance entre l’entrée et le stop',
        'Capital ÷ prix d’entrée',
        'Capital × risque % × distance entre l’entrée et le stop',
        'On divise le risque en euros par la perte par unité si le stop est touché.',
        0,
      ),
      q(
        'Pourquoi faut-il acheter moins d’unités quand le stop-loss est plus éloigné ?',
        'Parce que chaque unité perd davantage si le stop est touché',
        'Parce que les frais augmentent avec la distance',
        'Parce qu’un stop éloigné empêche l’achat',
        'Le risque par unité est plus grand : il faut donc moins d’unités pour rester dans le même budget de risque.',
        0,
      ),
    ],
    summary: [
      'On fixe le risque en euros avant de choisir la quantité.',
      'Quantité = (capital × risque %) ÷ distance entrée-stop.',
      'Un stop plus large impose une position plus petite.',
    ],
    keyTerms: [
      { term: 'Taille de position', definition: 'Quantité d’un actif achetée ou vendue, calculée selon le risque accepté.' },
      { term: 'Distance au stop', definition: 'Écart entre le prix d’entrée et le niveau du stop-loss.' },
    ],
  };
}

/** Atelier : ratio risque / rendement et espérance d'un plan. */
export function rrDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const entry = randInt(rng, 40, 180);
  const riskDist = pick(rng, [2, 3, 4, 5]);
  const multiplier = pick(rng, [1.5, 2, 2.5, 3]);
  const rewardDist = round(riskDist * multiplier, 2);
  const ratio = round(rewardDist / riskDist, 2);
  const stop = entry - riskDist;
  const target = entry + rewardDist;

  const entryEx = entry + 20;
  const riskDistEx = riskDist + 1;
  const multEx = multiplier === 3 ? 2 : 3;
  const rewardDistEx = round(riskDistEx * multEx, 2);
  return {
    intro:
      'Le ratio risque/rendement compare ce que vous risquez à ce que vous visez. Il se planifie avant l’entrée, avec le stop-loss et l’objectif.',
    sections: [
      {
        title: 'Calculer le ratio',
        body: [
          `Risque = entrée − stop ; rendement visé = objectif − entrée. Avec une entrée à ${fr(entry)} €, un stop à ${fr(stop)} € et un objectif à ${fr(target)} €, le risque est de ${fr(riskDist)} € et le gain visé de ${fr(rewardDist)} €.`,
          `Ratio = rendement ÷ risque = ${fr(rewardDist)} ÷ ${fr(riskDist)} = ${fr(ratio)} pour 1. Viser ${fr(ratio)} fois le risque ne rend pas le gain certain : cela décrit seulement le plan.`,
        ],
      },
      {
        title: 'Ce que le ratio ne dit pas',
        body: [
          'Un ratio élevé peut venir d’un objectif très lointain, rarement atteint. À l’inverse, un ratio faible peut être rentable si le scénario se réalise très souvent.',
          'Le ratio et le taux de réussite se complètent : il faut regarder l’espérance sur un grand nombre d’opérations, pas une seule.',
        ],
        bullets: ['Ratio = (objectif − entrée) ÷ (entrée − stop).', 'Un ratio élevé ne garantit pas la réussite.', 'Frais et glissement réduisent le rendement net.'],
      },
    ],
    example: {
      title: `Exemple : entrée ${fr(entryEx)} €, stop ${fr(entryEx - riskDistEx)} €, objectif ${fr(entryEx + rewardDistEx)} €`,
      body: [
        `Risque : ${fr(entryEx)} − ${fr(entryEx - riskDistEx)} = ${fr(riskDistEx)} €. Gain visé : ${fr(entryEx + rewardDistEx)} − ${fr(entryEx)} = ${fr(rewardDistEx)} €.`,
        `Ratio : ${fr(rewardDistEx)} ÷ ${fr(riskDistEx)} = ${fr(multEx)} pour 1.`,
      ],
      takeaway: 'Un bon ratio se définit avec des niveaux précis, pas avec une intuition.',
    },
    exercise: num(
      `Entrée à ${fr(entry)} €, stop-loss à ${fr(stop)} €, objectif à ${fr(target)} €. Quel est le ratio rendement/risque (arrondi au centième) ?`,
      '×',
      ratio,
      'Ratio = (objectif − entrée) ÷ (entrée − stop).',
      `Gain visé : ${fr(target)} − ${fr(entry)} = ${fr(rewardDist)} €. Risque : ${fr(entry)} − ${fr(stop)} = ${fr(riskDist)} €. Ratio = ${fr(rewardDist)} ÷ ${fr(riskDist)} = ${fr(ratio)}.`,
      0.02,
    ),
    quiz: [
      q(
        'Un ratio risque/rendement de 1 pour 2 signifie que…',
        'vous risquez 1 pour viser un gain de 2',
        'vous risquez 2 pour viser un gain de 1',
        'vous gagnerez 2 fois sur 3',
        'Le premier chiffre est le risque, le second le gain visé : 1 pour 2.',
        0,
      ),
      q(
        'Pourquoi un ratio très élevé ne suffit-il pas à rendre une stratégie rentable ?',
        'Parce que l’objectif peut être rarement atteint et que les pertes s’accumulent',
        'Parce que le stop-loss devient inutile',
        'Parce que les frais disparaissent',
        'Un objectif lointain a souvent une faible probabilité d’être touché : il faut aussi un taux de réussite suffisant.',
        1,
      ),
    ],
    summary: [
      'Ratio = gain visé ÷ risque pris.',
      'Le ratio se fixe avant l’entrée avec des niveaux précis.',
      'Ratio élevé ne veut pas dire gain garanti : le taux de réussite compte aussi.',
    ],
    keyTerms: [
      { term: 'Ratio risque/rendement', definition: 'Rapport entre le gain visé et la perte maximale acceptée sur une opération.' },
      { term: 'Objectif (take-profit)', definition: 'Niveau de prix auquel on prévoit de clôturer une position en gain.' },
    ],
  };
}

/** Atelier : résultat net d'un aller-retour, frais inclus. */
export function pnlDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const qty = randInt(rng, 2, 12) * 10;
  const buy = randInt(rng, 20, 90);
  const delta = pick(rng, [4, 6, 8, 10, -4, -6]);
  const sell = buy + delta;
  const gross = round(qty * delta, 2);
  const fees = round((qty * buy + qty * sell) * FEE_RATE, 2);
  const net = round(gross - fees, 2);

  const qtyEx = qty + 20;
  const buyEx = buy + 15;
  const deltaEx = delta > 0 ? delta - 2 : delta + 2;
  const sellEx = buyEx + deltaEx;
  const grossEx = round(qtyEx * deltaEx, 2);
  const feesEx = round((qtyEx * buyEx + qtyEx * sellEx) * FEE_RATE, 2);
  const netEx = round(grossEx - feesEx, 2);
  return {
    intro:
      'Le résultat net d’une opération, c’est ce qui reste vraiment sur le portefeuille : la variation de prix multipliée par la quantité, moins les frais des deux ordres.',
    sections: [
      {
        title: 'Du résultat brut au résultat net',
        body: [
          `Résultat brut = quantité × (prix de vente − prix d’achat). Ici : ${fr(qty)} × (${fr(sell)} − ${fr(buy)}) = ${fr(gross)} €.`,
          `Frais d’achat et de vente : 0,10 % × (${fr(qty * buy)} + ${fr(qty * sell)}) = ${fr(fees)} €. Résultat net = ${fr(gross)} − ${fr(fees)} = ${fr(net)} €.`,
        ],
      },
      {
        title: 'Un gain brut n’est pas un gain net',
        body: [
          'Quand la variation est faible, les frais peuvent transformer un gain théorique en perte réelle. Il faut toujours comparer la variation en euros au coût total des deux ordres.',
          'La quantité amplifie le résultat : 10 actions qui gagnent 4 € rapportent 40 € brut, 100 actions rapportent 400 € brut avant frais.',
        ],
        bullets: ['Résultat brut = quantité × écart de prix.', 'Frais = 0,10 % de chaque montant échangé.', 'Résultat net = brut − frais.'],
      },
    ],
    example: {
      title: `Exemple : ${fr(qtyEx)} actions achetées ${fr(buyEx)} € puis vendues ${fr(sellEx)} €`,
      body: [
        `Résultat brut : ${fr(qtyEx)} × ${fr(deltaEx)} = ${fr(grossEx)} €.`,
        `Frais : 0,10 % de ${fr(qtyEx * buyEx)} € et de ${fr(qtyEx * sellEx)} €, soit ${fr(feesEx)} €. Résultat net : ${fr(grossEx)} − ${fr(feesEx)} = ${fr(netEx)} €.`,
      ],
      takeaway: 'Toujours déduire les frais des deux ordres pour connaître le vrai résultat.',
    },
    exercise: num(
      `Vous achetez ${fr(qty)} actions à ${fr(buy)} € puis les revendez ${fr(sell)} €. Frais : 0,10 % à l’achat et à la vente. Quel est le résultat net (arrondi au centime) ?`,
      '€',
      net,
      `Résultat brut = ${fr(qty)} × (${fr(sell)} − ${fr(buy)}). Frais = 0,10 % des montants d’achat et de vente.`,
      `Brut : ${fr(qty)} × ${fr(delta)} = ${fr(gross)} €. Frais : ${fr(fees)} €. Net : ${fr(gross)} − ${fr(fees)} = ${fr(net)} €.`,
      0.05,
    ),
    quiz: [
      q(
        'Le résultat net d’une vente se calcule ainsi :',
        'Produit de la vente − coût total d’achat, frais inclus',
        'Prix de vente × quantité uniquement',
        'Prix de vente − prix d’achat, sans tenir compte de la quantité',
        'Il faut multiplier l’écart de prix par la quantité puis retirer les frais des deux ordres.',
        0,
      ),
      q(
        'Une action achetée 50 € et revendue 50,10 € avec 0,10 % de frais par ordre donne…',
        'un résultat net légèrement négatif à cause des frais',
        'un gain net garanti',
        'exactement zéro',
        'Les frais des deux ordres (environ 10 centimes) dépassent ou égalent la hausse de 10 centimes par action.',
        0,
      ),
    ],
    summary: [
      'Résultat brut = quantité × (prix de vente − prix d’achat).',
      'Le résultat net retire les frais d’achat et de vente.',
      'Sur de petites variations, les frais peuvent rendre l’opération perdante.',
    ],
    keyTerms: [
      { term: 'Résultat net', definition: 'Gain ou perte réel après déduction de tous les frais d’une opération.' },
      { term: 'Montant brut', definition: 'Valeur de l’échange avant prise en compte des frais.' },
    ],
  };
}

/** Atelier : prix moyen pondéré après un renforcement. */
export function avgDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const q1 = randInt(rng, 2, 9) * 10;
  const p1 = randInt(rng, 30, 90);
  const q2 = randInt(rng, 1, 4) * 10;
  const p2 = p1 - randInt(rng, 5, 14);
  const avg = round((q1 * p1 + q2 * p2) / (q1 + q2), 2);

  const q1Ex = q1 + 10;
  const p1Ex = p1 + 20;
  const q2Ex = q2 + 10;
  const p2Ex = p1Ex - randInt(rng, 8, 18);
  const avgEx = round((q1Ex * p1Ex + q2Ex * p2Ex) / (q1Ex + q2Ex), 2);
  return {
    intro:
      'Quand vous achetez plusieurs fois le même actif à des prix différents, votre prix moyen n’est pas une moyenne simple : il est pondéré par le nombre d’actions achetées à chaque fois.',
    sections: [
      {
        title: 'Prix moyen pondéré',
        body: [
          `Premier achat : ${fr(q1)} actions à ${fr(p1)} €, soit ${fr(q1 * p1)} €. Renforcement : ${fr(q2)} actions à ${fr(p2)} €, soit ${fr(q2 * p2)} €.`,
          `Montant total engagé : ${fr(q1 * p1 + q2 * p2)} € pour ${fr(q1 + q2)} actions. Prix moyen (hors frais) : ${fr(q1 * p1 + q2 * p2)} ÷ ${fr(q1 + q2)} = ${fr(avg)} €.`,
        ],
      },
      {
        title: 'Renforcer en baisse : opportunité ou piège ?',
        body: [
          'Renforcer fait baisser le prix moyen, ce qui peut réduire la hausse nécessaire pour revenir à l’équilibre. Mais cela augmente aussi le montant total exposé et donc la perte si le cours continue de chuter.',
          'Renforcer n’est pas automatique : cela doit rester prévu par un plan et compatible avec la taille maximale de position.',
        ],
        bullets: ['Prix moyen = montant total ÷ nombre total d’actions.', 'Renforcer en baisse fait baisser le prix moyen et monter le risque total.', 'Les frais d’achat s’ajoutent au coût de revient.'],
      },
    ],
    example: {
      title: `Exemple : ${fr(q1Ex)} actions à ${fr(p1Ex)} € puis ${fr(q2Ex)} actions à ${fr(p2Ex)} €`,
      body: [
        `Montant total : ${fr(q1Ex)} × ${fr(p1Ex)} + ${fr(q2Ex)} × ${fr(p2Ex)} = ${fr(q1Ex * p1Ex)} + ${fr(q2Ex * p2Ex)} = ${fr(q1Ex * p1Ex + q2Ex * p2Ex)} €.`,
        `Nombre total d’actions : ${fr(q1Ex + q2Ex)}. Prix moyen : ${fr(q1Ex * p1Ex + q2Ex * p2Ex)} ÷ ${fr(q1Ex + q2Ex)} = ${fr(avgEx)} €.`,
      ],
      takeaway: 'Le prix moyen dépend des montants investis à chaque achat, pas seulement des cours.',
    },
    exercise: num(
      `Vous achetez ${fr(q1)} actions à ${fr(p1)} €, puis ${fr(q2)} actions à ${fr(p2)} €. Hors frais, quel est votre prix moyen par action (arrondi au centime) ?`,
      '€',
      avg,
      'Prix moyen = (montant du 1er achat + montant du 2e achat) ÷ nombre total d’actions.',
      `Montant total : ${fr(q1 * p1)} + ${fr(q2 * p2)} = ${fr(q1 * p1 + q2 * p2)} € pour ${fr(q1 + q2)} actions. Prix moyen = ${fr(avg)} €.`,
      0.02,
    ),
    quiz: [
      q(
        'Comment calcule-t-on un prix moyen pondéré ?',
        'Montant total investi ÷ nombre total d’actions',
        'Moyenne simple des deux cours d’achat',
        'Dernier cours d’achat',
        'Chaque achat pèse selon son nombre d’actions : on divise le montant total par la quantité totale.',
        0,
      ),
      q(
        'Renforcer une position en baisse…',
        'fait baisser le prix moyen mais augmente l’exposition totale',
        'garantit un gain futur',
        'diminue toujours le risque total',
        'Le prix moyen baisse, mais le capital engagé augmente : le risque global ne disparaît pas.',
        0,
      ),
    ],
    summary: [
      'Prix moyen pondéré = montant total investi ÷ quantité totale.',
      'Renforcer en baisse réduit le prix moyen mais accroît l’exposition.',
      'Les frais font partie du coût de revient complet.',
    ],
    keyTerms: [
      { term: 'Prix moyen pondéré', definition: 'Coût moyen par action obtenu en divisant le montant total investi par la quantité totale.' },
      { term: 'Renforcement', definition: 'Achat supplémentaire du même actif pour augmenter la position.' },
    ],
  };
}

// La suite des ateliers (devises, drawdown, intérêts composés, PER, rendement) est dans marches.ts.
export const CALCULS_DRILLS = {
  fees: feesDrill,
  size: sizeDrill,
  rr: rrDrill,
  pnl: pnlDrill,
  avg: avgDrill,
} as const;

