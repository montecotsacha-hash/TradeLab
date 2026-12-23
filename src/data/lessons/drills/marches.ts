import { num, q } from '../builders';
import { fr, mulberry32, pct, pick, randInt, round, type DrillBody } from './utils';

/** Atelier : convertir des dollars en euros avec une paire de change. */
export function fxDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const amountEx = randInt(rng, 4, 18) * 100;
  const rateEx = round(1.05 + randInt(rng, 0, 15) * 0.01, 2);
  const eurEx = round(amountEx / rateEx, 2);

  const amountQ = randInt(rng, 6, 24) * 50;
  let rateQ = round(1.04 + randInt(rng, 0, 18) * 0.01, 2);
  if (rateQ === rateEx) rateQ = round(rateQ + 0.01, 2);
  const eurQ = round(amountQ / rateQ, 2);
  return {
    intro:
      'Une paire de change indique combien d’unités de la devise cotée valent une unité de la devise de base. Savoir convertir dans les deux sens est indispensable dès qu’un portefeuille détient un actif dans une autre devise.',
    sections: [
      {
        title: 'Lire EUR/USD',
        body: [
          `Avec EUR/USD = ${fr(rateEx)}, un euro vaut ${fr(rateEx)} dollar. Pour transformer des dollars en euros, on divise donc le montant en dollars par le cours : ${fr(amountEx)} ÷ ${fr(rateEx)} = ${fr(eurEx)} €.`,
          `Dans l’autre sens, pour passer d’euros en dollars, on multiplie par le cours. Le résultat est cohérent : ${fr(eurEx)} × ${fr(rateEx)} ≈ ${fr(amountEx)} $.`,
        ],
      },
      {
        title: 'Pourquoi cela compte pour votre portefeuille',
        body: [
          'Si vous détenez une action américaine cotée en dollars dans un portefeuille en euros, sa valeur en euros dépend à la fois du cours de l’action et du taux de change.',
          'Une action qui monte de 2 % en dollars peut ne progresser que de 1 % en euros si le dollar baisse de 1 % face à l’euro : le change ajoute une source de variation.',
        ],
        bullets: ['Devise de base : la première de la paire.', 'USD → EUR : diviser par le cours EUR/USD.', 'EUR → USD : multiplier par le cours EUR/USD.'],
      },
    ],
    example: {
      title: `Exemple : ${fr(amountEx)} $ à convertir avec EUR/USD = ${fr(rateEx)}`,
      body: [
        `Un euro s’échange contre ${fr(rateEx)} dollar. On divise le montant en dollars par ${fr(rateEx)} : ${fr(amountEx)} ÷ ${fr(rateEx)} = ${fr(eurEx)} €.`,
        `Si le cours passait à ${fr(round(rateEx + 0.05, 2))}, les mêmes ${fr(amountEx)} $ vaudraient ${fr(round(amountEx / (rateEx + 0.05), 2))} € : un euro plus fort réduit la valeur en euros des actifs en dollars.`,
      ],
      takeaway: 'Pour convertir des dollars en euros, on divise par le cours EUR/USD.',
    },
    exercise: num(
      `Avec un cours EUR/USD de ${fr(rateQ)}, combien valent ${fr(amountQ)} $ en euros (arrondi au centime) ?`,
      '€',
      eurQ,
      `Montant en euros = montant en dollars ÷ cours EUR/USD.`,
      `${fr(amountQ)} ÷ ${fr(rateQ)} = ${fr(eurQ)} €.`,
      0.03,
    ),
    quiz: [
      q(
        'EUR/USD = 1,10 signifie que…',
        '1 euro vaut 1,10 dollar américain',
        '1 dollar vaut 1,10 euro',
        '1 euro vaut 0,10 dollar',
        'La devise de base est l’euro : son prix est exprimé en dollars.',
        0,
      ),
      q(
        'Pour convertir des dollars en euros avec EUR/USD = 1,10, on…',
        'divise le montant en dollars par 1,10',
        'multiplie le montant en dollars par 1,10',
        'ajoute 1,10 au montant en dollars',
        'Un euro vaut 1,10 dollar, donc chaque euro « coûte » 1,10 dollar : on divise le montant en dollars par 1,10.',
        0,
      ),
    ],
    summary: [
      'EUR/USD = nombre de dollars pour un euro.',
      'Pour passer de USD en EUR, on divise par le cours ; pour passer de EUR en USD, on multiplie.',
      'Le change modifie la valeur en euros d’un actif coté en devise étrangère.',
    ],
    keyTerms: [
      { term: 'Taux de change', definition: 'Prix d’une devise exprimé dans une autre devise.' },
      { term: 'Risque de change', definition: 'Risque lié à la variation du taux de change entre la devise d’un actif et celle du portefeuille.' },
    ],
  };
}

/** Atelier : drawdown et hausse nécessaire pour récupérer. */
export function drawdownDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const peakEx = randInt(rng, 4, 20) * 500;
  const dropEx = pick(rng, [10, 15, 20, 25, 30, 40]);
  const lowEx = round(peakEx * (1 - dropEx / 100), 2);
  const recoveryEx = round((dropEx / (100 - dropEx)) * 100, 1);

  const peakQ = peakEx + 1000;
  let dropQ = pick(rng, [20, 25, 30, 35, 40, 45]);
  if (dropQ === dropEx) dropQ = dropQ === 45 ? 35 : dropQ + 5;
  const recoveryQ = round((dropQ / (100 - dropQ)) * 100, 1);
  return {
    intro:
      'Un drawdown est la baisse d’un portefeuille depuis son plus haut. Sa particularité mathématique est brutale : plus la baisse est profonde, plus la hausse nécessaire pour revenir au sommet devient disproportionnée.',
    sections: [
      {
        title: 'Ce que coûte une baisse',
        body: [
          `Depuis un sommet de ${fr(peakEx)} €, une baisse de ${pct(dropEx, 0)} amène le portefeuille à ${fr(lowEx)} €.`,
          `Pour revenir de ${fr(lowEx)} € à ${fr(peakEx)} €, il faut une hausse de ${pct(recoveryEx, 1)} : la hausse se calcule par rapport au point bas, qui est plus petit que le sommet de départ.`,
        ],
      },
      {
        title: 'Pourquoi la récupération est asymétrique',
        body: [
          'Une baisse de 50 % divise le capital par deux : il faut ensuite une hausse de 100 % pour retrouver la valeur initiale. Une baisse de 80 % exige une hausse de 400 %.',
          'C’est la raison d’être de la gestion du risque : limiter les pertes évite de devoir réaliser des gains énormes pour seulement revenir à zéro.',
        ],
        bullets: ['Drawdown = baisse depuis le plus haut.', 'Hausse nécessaire = baisse ÷ (100 − baisse) × 100.', 'Les pertes profondes sont difficiles à récupérer.'],
      },
    ],
    example: {
      title: `Exemple : ${fr(peakEx)} € puis baisse de ${pct(dropEx, 0)}`,
      body: [
        `Point bas : ${fr(peakEx)} × (1 − ${fr(dropEx, 0)} %) = ${fr(lowEx)} €.`,
        `Hausse nécessaire pour revenir à ${fr(peakEx)} € : (${fr(peakEx)} − ${fr(lowEx)}) ÷ ${fr(lowEx)} × 100 = ${pct(recoveryEx, 1)}.`,
      ],
      takeaway: 'Une baisse en pourcentage demande toujours une hausse en pourcentage plus importante pour être effacée.',
    },
    exercise: num(
      `Un portefeuille subit une baisse de ${pct(dropQ, 0)} depuis son sommet. Quelle hausse en pourcentage est nécessaire depuis le point bas pour revenir au sommet (arrondie au dixième) ?`,
      '%',
      recoveryQ,
      'Hausse nécessaire = baisse ÷ (100 − baisse) × 100.',
      `Hausse = ${fr(dropQ, 0)} ÷ (100 − ${fr(dropQ, 0)}) × 100 = ${fr(recoveryQ, 1)} %.`,
      0.15,
    ),
    quiz: [
      q(
        'Après une baisse de 50 %, quelle hausse faut-il pour revenir au capital de départ ?',
        '100 %',
        '50 %',
        '25 %',
        'Le capital est divisé par deux : il faut le multiplier par deux, soit une hausse de 100 %.',
        0,
      ),
      q(
        'Pourquoi les drawdowns sont-ils dangereux ?',
        'Plus la baisse est forte, plus la hausse nécessaire devient disproportionnée',
        'Parce que les frais augmentent avec la baisse',
        'Parce que le prix des actions devient nul',
        'L’asymétrie baisse/hausse rend les pertes profondes très difficiles à récupérer.',
        0,
      ),
    ],
    summary: [
      'Un drawdown mesure la baisse depuis le plus haut du portefeuille.',
      'La hausse nécessaire pour récupérer est toujours supérieure à la baisse subie.',
      'Limiter les pertes est plus efficace que chercher à les rattraper.',
    ],
    keyTerms: [
      { term: 'Drawdown', definition: 'Baisse d’un portefeuille ou d’un actif depuis son plus haut historique.' },
      { term: 'Récupération', definition: 'Hausse nécessaire pour revenir au sommet précédent après une baisse.' },
    ],
  };
}

/** Atelier : intérêts composés et croissance d'un capital. */
export function compoundDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const capitalEx = randInt(rng, 2, 10) * 1000;
  const rateEx = pick(rng, [4, 5, 6, 7, 8]);
  const yearsEx = pick(rng, [3, 4, 5]);
  const finalEx = round(capitalEx * (1 + rateEx / 100) ** yearsEx, 2);

  const capitalQ = capitalEx + 1000;
  let rateQ = pick(rng, [5, 6, 7, 8, 9]);
  if (rateQ === rateEx) rateQ = rateQ === 9 ? 6 : rateQ + 1;
  const yearsQ = yearsEx === 5 ? 3 : 5;
  const finalQ = round(capitalQ * (1 + rateQ / 100) ** yearsQ, 2);
  return {
    intro:
      'Avec les intérêts composés, les gains d’une année s’ajoutent au capital et produisent à leur tour des gains les années suivantes. Ce mécanisme est puissant sur la durée, mais il amplifie aussi les frais et l’inflation.',
    sections: [
      {
        title: 'La formule des intérêts composés',
        body: [
          `Chaque année, le capital est multiplié par (1 + taux). Après n années, la valeur finale vaut : capital × (1 + taux)^n. Ici : ${fr(capitalEx)} × (1 + ${fr(rateEx, 0)} %)^${yearsEx} = ${fr(finalEx)} €.`,
          `L’exposant signifie que le taux s’applique au capital déjà augmenté des intérêts précédents : ce n’est pas capital × taux × n.`,
        ],
      },
      {
        title: 'Le temps, ingrédient principal',
        body: [
          'Plus l’horizon est long, plus la part des intérêts dans la valeur finale augmente. Un capital placé tôt, même à un taux modéré, peut dépasser un capital placé tard à un taux plus élevé.',
          'En pratique, les frais de gestion et l’inflation rognent ce rendement : ce qui compte est le rendement net réel, pas le taux affiché.',
        ],
        bullets: ['Valeur finale = capital × (1 + taux)^nombre d’années.', 'Le temps amplifie l’effet des intérêts composés.', 'Frais et inflation réduisent le gain réel.'],
      },
    ],
    example: {
      title: `Exemple : ${fr(capitalEx)} € placés à ${pct(rateEx, 0)} pendant ${yearsEx} ans`,
      body: [
        `Facteur de croissance : (1 + ${fr(rateEx, 0)} %)^${yearsEx} ≈ ${fr((1 + rateEx / 100) ** yearsEx, 4)}.`,
        `Valeur finale : ${fr(capitalEx)} × ${fr((1 + rateEx / 100) ** yearsEx, 4)} = ${fr(finalEx)} €, soit ${fr(finalEx - capitalEx)} € d’intérêts cumulés.`,
      ],
      takeaway: 'Les intérêts composés rémunèrent le capital et les intérêts déjà gagnés.',
    },
    exercise: num(
      `Un capital de ${fr(capitalQ)} € est placé à ${pct(rateQ, 0)} par an avec intérêts composés. Quelle est sa valeur après ${yearsQ} ans (arrondie au centime) ?`,
      '€',
      finalQ,
      'Valeur finale = capital × (1 + taux)^années.',
      `${fr(capitalQ)} × (1 + ${fr(rateQ, 0)} %)^${yearsQ} = ${fr(finalQ)} €.`,
      0.05,
    ),
    quiz: [
      q(
        '« Intérêts composés » signifie que…',
        'les intérêts produisent eux-mêmes des intérêts les années suivantes',
        'on retire les intérêts chaque année',
        'le taux d’intérêt baisse chaque année',
        'Les intérêts s’ajoutent au capital et deviennent productifs à leur tour.',
        0,
      ),
      q(
        'Selon la règle de 72, un capital placé à 10 % par an double approximativement en…',
        'environ 7 ans',
        'exactement 10 ans',
        '2 ans',
        'La règle de 72 estime la durée de doublement : 72 ÷ 10 ≈ 7,2 ans.',
        0,
      ),
    ],
    summary: [
      'Valeur finale = capital × (1 + taux)^années.',
      'Les intérêts composés accélèrent la croissance sur longue période.',
      'Le rendement utile est net des frais et de l’inflation.',
    ],
    keyTerms: [
      { term: 'Intérêts composés', definition: 'Intérêts qui s’ajoutent au capital et produisent à leur tour des intérêts.' },
      { term: 'Horizon de placement', definition: 'Durée pendant laquelle un capital reste investi.' },
    ],
  };
}

/** Atelier : PER, BPA et capitalisation. */
export function perDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const sharesEx = randInt(rng, 4, 14) * 50;
  const epsEx = round(2 + randInt(rng, 0, 8) * 0.5, 2);
  const profitEx = round(sharesEx * epsEx, 2);
  const perEx = pick(rng, [12, 15, 18, 20, 24]);
  const priceEx = round(epsEx * perEx, 2);

  const sharesQ = randInt(rng, 5, 16) * 50;
  const epsQ = round(1.5 + randInt(rng, 0, 9) * 0.5, 2);
  const profitQ = round(sharesQ * epsQ, 2);
  const perQ = pick(rng, [14, 16, 18, 22, 25]);
  const priceQ = round(epsQ * perQ, 2);
  return {
    intro:
      'Le PER (price earning ratio) est le rapport entre le cours d’une action et son bénéfice par action. C’est l’un des indicateurs de valorisation les plus utilisés pour comparer des entreprises.',
    sections: [
      {
        title: 'BPA, capitalisation et PER',
        body: [
          `Bénéfice par action (BPA) = bénéfice net ÷ nombre d’actions. Avec ${fr(profitEx)} M€ de bénéfice et ${fr(sharesEx)} millions d’actions, le BPA est de ${fr(epsEx)} €.`,
          `PER = cours ÷ BPA. À ${fr(priceEx)} € par action, le PER vaut ${fr(priceEx)} ÷ ${fr(epsEx)} = ${fr(perEx, 1)}. La capitalisation boursière, elle, vaut cours × nombre d’actions = ${fr(round(priceEx * sharesEx, 2))} M€.`,
        ],
      },
      {
        title: 'Interpréter un PER sans se tromper',
        body: [
          'Un PER de 20 signifie que l’investisseur paie 20 fois les bénéfices annuels par action. Un PER élevé traduit souvent des attentes de forte croissance ; un PER faible peut signaler une entreprise sous-évaluée ou un marché inquiet.',
          'Le PER ne se compare qu’entre entreprises du même secteur et avec la même structure de bénéfices. Une entreprise qui ne fait pas de bénéfice n’a pas de PER significatif.',
        ],
        bullets: ['BPA = bénéfice net ÷ nombre d’actions.', 'PER = cours ÷ BPA.', 'Un PER élevé implique des attentes élevées, pas une certitude de croissance.'],
      },
    ],
    example: {
      title: `Exemple : bénéfice de ${fr(profitEx)} M€, ${fr(sharesEx)} M d’actions, cours ${fr(priceEx)} €`,
      body: [
        `BPA = ${fr(profitEx)} ÷ ${fr(sharesEx)} = ${fr(epsEx)} € par action.`,
        `PER = ${fr(priceEx)} ÷ ${fr(epsEx)} = ${fr(perEx, 1)}. Capitalisation = ${fr(priceEx)} × ${fr(sharesEx)} = ${fr(round(priceEx * sharesEx, 2))} M€.`,
      ],
      takeaway: 'Le PER compare le prix payé aux bénéfices annuels générés par action.',
    },
    exercise: num(
      `Une entreprise réalise ${fr(profitQ)} M€ de bénéfice net pour ${fr(sharesQ)} millions d’actions. L’action cote ${fr(priceQ)} €. Quel est son PER (arrondi au dixième) ?`,
      '×',
      round(priceQ / epsQ, 1),
      'Calculez d’abord le BPA = bénéfice ÷ nombre d’actions, puis PER = cours ÷ BPA.',
      `BPA = ${fr(profitQ)} ÷ ${fr(sharesQ)} = ${fr(epsQ)} €. PER = ${fr(priceQ)} ÷ ${fr(epsQ)} = ${fr(round(priceQ / epsQ, 1))}.`,
      0.15,
    ),
    quiz: [
      q(
        'Le PER se calcule comme…',
        'cours de l’action ÷ bénéfice par action',
        'cours de l’action × nombre d’actions',
        'bénéfice net ÷ capitalisation',
        'PER = Price Earning Ratio = prix de l’action divisé par le bénéfice par action.',
        0,
      ),
      q(
        'Un PER de 20 signifie que…',
        'les investisseurs paient 20 fois les bénéfices annuels par action',
        'l’entreprise gagne 20 % par an',
        'l’action vaut 20 €',
        'Le cours représente 20 années de bénéfices par action au niveau actuel.',
        0,
      ),
    ],
    summary: [
      'BPA = bénéfice net ÷ nombre d’actions.',
      'PER = cours ÷ BPA ; capitalisation = cours × nombre d’actions.',
      'Le PER se compare dans le même secteur et ne dit rien à lui seul sur l’avenir.',
    ],
    keyTerms: [
      { term: 'PER', definition: 'Rapport entre le cours d’une action et son bénéfice par action.' },
      { term: 'BPA', definition: 'Bénéfice net par action, obtenu en divisant le bénéfice par le nombre d’actions.' },
      { term: 'Capitalisation boursière', definition: 'Valeur totale d’une entreprise en Bourse : cours × nombre d’actions.' },
    ],
  };
}

/** Atelier : rendement du dividende. */
export function yieldDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const priceEx = randInt(rng, 25, 125);
  const dividendEx = round(0.8 + randInt(rng, 0, 24) * 0.1, 2);
  const yieldEx = round((dividendEx / priceEx) * 100, 2);

  const priceQ = randInt(rng, 30, 140);
  const dividendQ = round(1 + randInt(rng, 0, 28) * 0.1, 2);
  const yieldQ = round((dividendQ / priceQ) * 100, 2);
  return {
    intro:
      'Le rendement du dividende mesure le revenu annuel versé par une action par rapport à son cours. Il complète la variation du cours pour évaluer le rendement total d’un investissement.',
    sections: [
      {
        title: 'Calculer le rendement du dividende',
        body: [
          `Rendement du dividende = dividende annuel par action ÷ cours × 100. Une action à ${fr(priceEx)} € qui verse ${fr(dividendEx)} € par an offre ${fr(dividendEx)} ÷ ${fr(priceEx)} × 100 = ${pct(yieldEx, 2)}.`,
          `Le rendement total ajoute la variation du cours aux dividendes : (variation de cours + dividendes) ÷ prix d’achat × 100.`,
        ],
      },
      {
        title: 'Un rendement élevé n’est pas cadeau',
        body: [
          'Un rendement très élevé apparaît souvent parce que le cours a chuté ou parce que le marché doute de la capacité de l’entreprise à maintenir son dividende. Le dividende n’est jamais garanti : il peut être réduit ou supprimé.',
          'À l’inverse, une entreprise qui réinvestit tous ses bénéfices affiche un rendement nul mais peut créer de la valeur par sa croissance.',
        ],
        bullets: ['Rendement du dividende = dividende ÷ cours × 100.', 'Rendement total = variation de cours + dividendes.', 'Un rendement élevé peut signaler un risque, pas une opportunité certaine.'],
      },
    ],
    example: {
      title: `Exemple : action à ${fr(priceEx)} €, dividende de ${fr(dividendEx)} €`,
      body: [
        `Rendement du dividende : ${fr(dividendEx)} ÷ ${fr(priceEx)} × 100 = ${pct(yieldEx, 2)}.`,
        `Pour 10 actions, le revenu annuel serait de ${fr(round(dividendEx * 10, 2))} €, pour un investissement de ${fr(priceEx * 10)} €.`,
      ],
      takeaway: 'Le rendement du dividende rapporte le revenu annuel au prix payé aujourd’hui.',
    },
    exercise: num(
      `Une action cote ${fr(priceQ)} € et verse un dividende annuel de ${fr(dividendQ)} € par action. Quel est le rendement du dividende (arrondi au centième) ?`,
      '%',
      yieldQ,
      'Rendement = dividende annuel ÷ cours × 100.',
      `${fr(dividendQ)} ÷ ${fr(priceQ)} × 100 = ${fr(yieldQ, 2)} %.`,
      0.06,
    ),
    quiz: [
      q(
        'Le rendement du dividende se calcule par…',
        'dividende annuel par action ÷ cours × 100',
        'dividende ÷ bénéfice × 100',
        'cours ÷ dividende × 100',
        'On rapporte le dividende annuel au prix de l’action.',
        0,
      ),
      q(
        'Un rendement du dividende très élevé peut…',
        'signaler une baisse du cours ou une inquiétude sur le dividende',
        'garantir que le dividende ne baissera jamais',
        'signifier que l’entreprise ne verse rien',
        'Le rendement monte mécaniquement quand le cours baisse, ce qui peut refléter un risque.',
        0,
      ),
    ],
    summary: [
      'Rendement du dividende = dividende annuel ÷ cours × 100.',
      'Le rendement total inclut la variation du cours et les dividendes.',
      'Un dividende n’est jamais garanti et un rendement élevé peut cacher un risque.',
    ],
    keyTerms: [
      { term: 'Dividende', definition: 'Part du bénéfice qu’une entreprise verse à ses actionnaires.' },
      { term: 'Rendement total', definition: 'Gain combiné de la variation du cours et des dividendes reçus, rapporté au prix d’achat.' },
    ],
  };
}

export const MARCHES_DRILLS = {
  fx: fxDrill,
  drawdown: drawdownDrill,
  compound: compoundDrill,
  per: perDrill,
  yield: yieldDrill,
} as const;
