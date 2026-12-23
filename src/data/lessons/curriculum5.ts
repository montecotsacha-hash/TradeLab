import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'commodities-deep',
    order: 16,
    title: 'Matières premières',
    shortTitle: 'Matières 1res',
    description: 'Offre, demande, stocks et contrats à terme : comprendre les marchés physiques.',
    illustration: 'commodities',
  },
  {
    id: 'etf-passive',
    order: 17,
    title: 'ETF et gestion passive',
    shortTitle: 'ETF',
    description: 'Frais, suivi d’indice, diversification et risque de change des fonds indiciels.',
    illustration: 'diversification',
  },
  {
    id: 'stats-journal',
    order: 18,
    title: 'Statistiques du journal',
    shortTitle: 'Journal +',
    description: 'Lire ses statistiques sans se raconter d’histoires : taux de réussite, échantillon et biais.',
    illustration: 'journal',
  },
];

const lessons: Lesson[] = [
  // ── Unité 16 : Matières premières ────────────────────────────────────────
  L({
    id: 'm16-l1',
    moduleId: 'commodities-deep',
    title: 'Offre, demande et stocks : le cycle des matières premières',
    shortDescription: 'Comprendre ce qui fixe le prix du pétrole, de l’or ou du blé.',
    intro:
      'Le prix d’une matière première dépend de son équilibre physique : production disponible, consommation, niveau des stocks et coût de transport. Les marchés financiers anticipent ces équilibres avant qu’ils ne se réalisent.',
    sections: [
      {
        title: 'Le rôle des stocks',
        body: [
          'Quand la production dépasse la consommation, les stocks augmentent et font pression à la baisse sur les prix. Quand les stocks diminuent, la moindre perturbation d’offre peut provoquer une flambée.',
          'Les matières premières agricoles dépendent aussi de la météo et des récoltes ; l’énergie dépend des décisions de production des grands pays producteurs et des tensions géopolitiques.',
        ],
      },
      {
        title: 'Le coût de portage',
        body: [
          'Stocker du pétrole ou du blé coûte de l’argent (entrepôts, assurance, pertes). Les contrats à terme intègrent ce coût : c’est pour cela que le prix d’un contrat plus lointain peut être supérieur au prix au comptant.',
        ],
        bullets: ['Stocks en hausse = pression baissière.', 'Stocks tendus = sensibilité forte aux chocs d’offre.', 'Les contrats à terme reflètent les coûts de stockage et les anticipations.'],
      },
    ],
    example: {
      title: 'Exemple : stocks de pétrole en forte hausse',
      body: [
        'Les stocks de pétrole augmentent plusieurs semaines de suite alors que la demande ralentit. Les prix baissent car il faut écouler les barils excédentaires.',
        'À l’inverse, une baisse inattendue des stocks dans une période de forte demande peut faire monter le prix brutalement.',
      ],
      takeaway: 'Les stocks sont un indicateur clé de l’équilibre entre offre et demande physique.',
    },
    exercise: ex(
      'Les stocks de pétrole augmentent fortement pendant que la demande stagne. Effet probable sur le prix ?',
      'Une pression à la baisse, car l’offre dépasse la consommation',
      'Une hausse automatique du prix',
      'Aucun effet sur le prix',
      'Des stocks excédentaires poussent les vendeurs à baisser leurs prix pour écouler la production.',
      'Exact : stocks en hausse = pression baissière.',
    ),
    quiz: [
      q(
        'Le prix d’une matière première dépend principalement de…',
        'l’équilibre entre production, consommation et niveau des stocks',
        'du nombre d’actionnaires de TotalEnergies',
        'du niveau du CAC 40 uniquement',
        'Les fondamentaux physiques (offre, demande, stocks) déterminent le prix de long terme.',
        0,
      ),
      q(
        'Pourquoi un choc d’offre fait-il fortement monter le pétrole quand les stocks sont bas ?',
        'Parce qu’il y a peu de réserve pour compenser la pénurie',
        'Parce que les stocks bas augmentent les taxes',
        'Parce que les producteurs arrêtent de vendre',
        'Avec des stocks faibles, chaque baril manquant devient critique pour les acheteurs.',
        0,
      ),
    ],
    summary: ['Offre, demande et stocks déterminent le prix physique.', 'Des stocks bas rendent le prix très sensible aux chocs.', 'Les contrats à terme anticipent ces équilibres et intègrent le coût de stockage.'],
    keyTerms: [
      { term: 'Stocks', definition: 'Quantités de matières premières disponibles dans les entrepôts et réservoirs.' },
      { term: 'Choc d’offre', definition: 'Perturbation soudaine de la production ou du transport qui réduit l’offre disponible.' },
    ],
  }),
  L({
    id: 'm16-l2',
    moduleId: 'commodities-deep',
    title: 'Contango, backwardation et coût du roll',
    shortDescription: 'Comprendre pourquoi un ETF pétrole ne suit pas exactement le prix au comptant.',
    intro:
      'Les fonds et ETF de matières premières n’achètent pas un baril physique : ils utilisent des contrats à terme qu’il faut renouveler avant échéance. Ce renouvellement, appelé « roll », peut créer un coût ou un gain.',
    sections: [
      {
        title: 'Contango et backwardation',
        body: [
          'En contango, les contrats à terme lointains sont plus chers que les contrats proches : le vendeur d’un contrat proche doit acheter plus cher le contrat suivant, ce qui crée un coût de roll négatif pour le fonds.',
          'En backwardation, les contrats proches sont plus chers que les lointains : le roll peut au contraire rapporter. Ces situations reflètent les stocks et la tension sur l’offre.',
        ],
      },
      {
        title: 'Conséquence pour l’investisseur',
        body: [
          'Un ETF pétrole peut baisser alors que le prix au comptant reste stable, simplement à cause d’un contango persistant. À l’inverse, en backwardation, le fonds peut mieux performer que le comptant.',
        ],
        bullets: ['Contango : contrats lointains plus chers → roll coûteux.', 'Backwardation : contrats proches plus chers → roll favorable.', 'Un ETF de matières premières n’est pas équivalent à une détention physique.'],
      },
    ],
    example: {
      title: 'Exemple : contango de 2 $ par baril',
      body: [
        'Le contrat du mois prochain cote 70 $ et celui du mois suivant 72 $. Le fonds vend son contrat à 70 $ et rachète le suivant à 72 $ : il perd 2 $ par baril lors du roll.',
        'Même si le prix au comptant ne bouge pas, la valeur du fonds diminue à chaque renouvellement.',
      ],
      takeaway: 'Le roll peut coûter ou rapporter : il faut vérifier la structure des contrats avant d’investir dans un ETF de matières premières.',
    },
    exercise: ex(
      'En contango, que se passe-t-il quand un fonds renouvelle ses contrats à terme ?',
      'Il vend le contrat proche moins cher et achète le contrat suivant plus cher : le roll a un coût',
      'Il gagne automatiquement la différence',
      'Le prix du contrat suivant est toujours inférieur',
      'En contango, les contrats lointains sont plus chers : renouveler coûte de l’argent.',
      'Exact : le contango crée un coût de roulement.',
    ),
    quiz: [
      q(
        'La backwardation désigne une situation où…',
        'les contrats à terme proches sont plus chers que les contrats lointains',
        'les contrats lointains sont plus chers que les contrats proches',
        'le prix au comptant est nul',
        'En backwardation, la courbe des futures est décroissante.',
        0,
      ),
      q(
        'Pourquoi un ETF pétrole peut-il baisser alors que le prix au comptant reste stable ?',
        'À cause du coût de renouvellement des contrats à terme (roll)',
        'Parce que les ETF ne peuvent pas détenir de pétrole',
        'Parce que le pétrole est interdit à la vente',
        'Le fonds roule ses contrats chaque mois ; en contango, ce roulement coûte.',
        0,
      ),
    ],
    summary: ['En contango, le roll coûte ; en backwardation, il peut rapporter.', 'Les ETF de matières premières reposent sur des contrats à terme renouvelés.', 'Leur performance peut différer fortement du prix au comptant.'],
    keyTerms: [
      { term: 'Contango', definition: 'Situation où les contrats à terme lointains sont plus chers que les contrats proches.' },
      { term: 'Roll', definition: 'Renouvellement d’un contrat à terme expirant par un contrat d’échéance plus lointaine.' },
    ],
  }),
  createDrill('drawdown', { id: 'm16-l3', moduleId: 'commodities-deep', title: 'Atelier : cycle des matières premières et drawdown', seed: 1603 }),
  createDrill('compound', { id: 'm16-l4', moduleId: 'commodities-deep', title: 'Atelier : croissance composée d’un capital dans le temps', seed: 1604 }),
  createDrill('rr', { id: 'm16-l5', moduleId: 'commodities-deep', title: 'Atelier : risque et rendement sur un future', seed: 1605 }),

  // ── Unité 17 : ETF et gestion passive ────────────────────────────────────
  L({
    id: 'm17-l1',
    moduleId: 'etf-passive',
    title: 'ETF : frais, réplication et suivi d’indice',
    shortDescription: 'Ce qui différencie deux ETF qui suivent le même indice.',
    intro:
      'Un ETF cherche à répliquer la performance d’un indice à moindres frais. Deux ETF sur le même indice peuvent pourtant ne pas offrir exactement le même rendement : frais, méthode de réplication et qualité du suivi comptent.',
    sections: [
      {
        title: 'Les frais et le suivi',
        body: [
          'Les frais de gestion (TER) sont prélevés chaque année sur l’encours. Un écart de 0,40 % par an semble petit, mais sur 20 ans il représente une part significative du rendement composé. La tracking difference mesure l’écart réel entre la performance de l’ETF et celle de l’indice.',
          'La réplication physique détient les actions de l’indice ; la réplication synthétique utilise des dérivés (swap) pour répliquer la performance. Les deux peuvent être efficaces, avec des risques de contrepartie différents.',
        ],
      },
      {
        title: 'Ce qu’il faut vérifier',
        body: [
          'Regardez l’encours et la liquidité, l’écart réel de suivi, la taille du fonds, la politique de distribution (capitalisant ou distribuant) et la devise de cotation. Un ETF très petit peut fermer ou avoir un spread plus large.',
        ],
        bullets: ['TER : frais annuels prélevés sur l’encours.', 'Tracking difference : écart réel avec l’indice.', 'Vérifiez aussi liquidité, taille et devise de cotation.'],
      },
    ],
    example: {
      title: 'Exemple : 0,10 % contre 0,50 % de frais',
      body: [
        'Un capital de 10 000 € placé 20 ans avec un rendement brut de 6 % par an donne environ 29 360 € avec des frais de 0,10 %, contre 27 080 € avec 0,50 % de frais.',
        'Sans changer la performance de l’indice, les frais ont coûté plus de 2 200 € sur la durée.',
      ],
      takeaway: 'Sur longue période, quelques dixièmes de pourcentage de frais pèsent lourdement sur le capital final.',
    },
    exercise: ex(
      'Deux ETF suivent le même indice. Lequel est généralement préférable pour un investisseur de long terme ?',
      'Celui dont les frais totaux et l’écart de suivi réel avec l’indice sont les plus faibles, à liquidité suffisante',
      'Celui qui affiche le plus gros encours publicitaire',
      'Celui qui a les frais les plus élevés car il est plus cher',
      'À indice égal, des frais faibles et un bon suivi laissent davantage de performance à l’investisseur.',
      'Exact : frais et qualité de suivi font la différence sur la durée.',
    ),
    quiz: [
      q(
        'Le TER d’un ETF correspond à…',
        'ses frais de gestion annuels prélevés sur l’encours',
        'la taxe sur les plus-values',
        'le dividende versé chaque mois',
        'Le Total Expense Ratio mesure les frais annuels du fonds.',
        0,
      ),
      q(
        'La tracking difference d’un ETF mesure…',
        'l’écart réel entre sa performance et celle de son indice de référence',
        'le nombre d’actions détenues',
        'la différence entre le prix d’achat et le prix de vente',
        'Elle reflète les frais et l’efficacité de la réplication sur une période.',
        0,
      ),
    ],
    summary: ['À indice égal, les frais et l’écart de suivi déterminent le rendement net.', 'Réplication physique ou synthétique : comprendre le risque associé.', 'Liquidité, taille du fonds et devise de cotation comptent aussi.'],
    keyTerms: [
      { term: 'ETF', definition: 'Fonds négocié en Bourse qui réplique généralement un indice.' },
      { term: 'TER', definition: 'Total Expense Ratio : frais de gestion annuels d’un ETF, en pourcentage de l’encours.' },
    ],
  }),
  L({
    id: 'm17-l2',
    moduleId: 'etf-passive',
    title: 'Diversification internationale et risque de change',
    shortDescription: 'Pourquoi un ETF monde réduit le risque spécifique mais pas le risque de marché.',
    intro:
      'Un ETF mondial détient des milliers d’entreprises de nombreux pays. Il réduit fortement le risque lié à une entreprise ou à un pays, mais il reste exposé au risque de marché global et, pour un investisseur en euros, au risque de change.',
    sections: [
      {
        title: 'Ce que la diversification élimine',
        body: [
          'La diversification supprime le risque spécifique : la faillite d’une entreprise ne pèse presque rien dans un panier de plusieurs milliers de titres. Elle ne supprime pas le risque systématique : en cas de crise mondiale, la plupart des marchés baissent ensemble.',
        ],
      },
      {
        title: 'L’exposition aux devises',
        body: [
          'Un ETF monde contient une majorité d’actions américaines cotées en dollars. Pour un portefeuille en euros, une baisse du dollar face à l’euro réduit la performance convertie, même si les actions montent.',
          'Certains ETF sont couverts contre le risque de change (EUR hedged), d’autres non. La couverture a un coût et n’est pas toujours nécessaire selon l’horizon.',
        ],
        bullets: ['Diversification = moins de risque spécifique.', 'Le risque de marché reste présent.', 'Un ETF non couvert en euros dépend du taux EUR/USD.'],
      },
    ],
    example: {
      title: 'Exemple : indice +5 % mais portefeuille +2 %',
      body: [
        'Un indice mondial gagne 5 % en dollars sur l’année. Sur la même période, le dollar baisse de 3 % face à l’euro.',
        'Pour un investisseur en euros non couvert, la performance convertie est d’environ 5 % − 3 % = +2 %, avant frais.',
      ],
      takeaway: 'La performance d’un investissement international se lit toujours dans la devise du portefeuille.',
    },
    exercise: ex(
      'Un ETF monde en dollars gagne 5 % mais le dollar baisse de 3 % face à l’euro. Pour un investisseur en euros non couvert, la performance est proche de…',
      '+2 %',
      '+8 %',
      '−8 %',
      'La baisse du dollar réduit la performance convertie en euros : environ +2 %.',
      'Exact : change et performance du marché se cumulent.',
    ),
    quiz: [
      q(
        'Un ETF mondial diversifié réduit principalement…',
        'le risque spécifique lié à une entreprise ou à un pays',
        'le risque de marché global',
        'le risque de change',
        'La diversification annule le risque spécifique mais pas le risque systématique.',
        0,
      ),
      q(
        'Pour un investisseur en euros, un ETF américain non couvert contre le change…',
        'subit l’effet du taux de change EUR/USD en plus du cours des actions',
        'ne dépend jamais du dollar',
        'est automatiquement couvert',
        'La valeur en euros dépend à la fois des actions et de la parité euro-dollar.',
        0,
      ),
    ],
    summary: ['La diversification réduit le risque spécifique, pas le risque de marché.', 'Le risque de change s’ajoute pour les actifs cotés en devise étrangère.', 'La couverture de change a un coût et se choisit selon l’objectif.'],
    keyTerms: [
      { term: 'Risque spécifique', definition: 'Risque propre à une entreprise ou un secteur, réductible par la diversification.' },
      { term: 'Risque systématique', definition: 'Risque de marché qui touche l’ensemble des actifs et ne peut pas être éliminé par diversification.' },
    ],
  }),
  createDrill('fees', { id: 'm17-l3', moduleId: 'etf-passive', title: 'Atelier : frais d’ordre et seuil de rentabilité', seed: 1703 }),
  createDrill('compound', { id: 'm17-l4', moduleId: 'etf-passive', title: 'Atelier : capitalisation composée sur le long terme', seed: 1704 }),
  createDrill('fx', { id: 'm17-l5', moduleId: 'etf-passive', title: 'Atelier : performance convertie en euros', seed: 1705 }),

  // ── Unité 18 : Statistiques du journal ───────────────────────────────────
  L({
    id: 'm18-l1',
    moduleId: 'stats-journal',
    title: 'Taux de réussite, gain moyen et perte moyenne',
    shortDescription: 'Lire les statistiques de son journal sans se focaliser sur un seul chiffre.',
    intro:
      'Le journal résume vos opérations avec plusieurs statistiques complémentaires : taux de réussite, gain moyen, perte moyenne, ratio gain/perte et résultat net. Aucune ne suffit seule pour juger une stratégie.',
    sections: [
      {
        title: 'Un exemple qui trompe',
        body: [
          'Une stratégie avec 80 % de réussite peut perdre de l’argent si les 20 % de pertes sont énormes et les gains minuscules. À l’inverse, 40 % de réussite peut être très rentable avec un gain moyen trois fois supérieur à la perte moyenne.',
          'Le résultat net intègre tous ces éléments et les frais. Le gain moyen et la perte moyenne montrent ensuite si la stratégie dépend de quelques gros gains ou si elle est régulière.',
        ],
      },
      {
        title: 'Comparer avec le plan',
        body: [
          'Les statistiques ne disent pas si vous avez bien exécuté votre plan. Un trade gagnant pris hors plan peut être une mauvaise décision, et une perte prise dans le cadre du plan une bonne décision.',
        ],
        bullets: ['Taux de réussite seul = trompeur.', 'Gain moyen ÷ perte moyenne complète le tableau.', 'Vérifiez aussi le respect du plan.'],
      },
    ],
    example: {
      title: 'Exemple : 80 % de réussite mais résultat négatif',
      body: [
        '10 trades : 8 gains de 20 € et 2 pertes de 150 €. Résultat = 8 × 20 − 2 × 150 = 160 − 300 = −140 € avant frais.',
        'Malgré 80 % de réussite, la stratégie perd de l’argent car les rares pertes sont trop lourdes.',
      ],
      takeaway: 'Le taux de réussite ne dit rien sans le montant moyen des gains et des pertes.',
    },
    exercise: ex(
      'Une stratégie réussit 8 fois sur 10 avec des gains de 20 € et 2 pertes de 150 €. Que montre le calcul ?',
      'Une perte nette de 140 € : les pertes moyennes sont trop lourdes malgré le fort taux de réussite',
      'Un gain net de 160 €',
      'Un résultat nul',
      '8 × 20 = 160 € de gains, 2 × 150 = 300 € de pertes : résultat net −140 €.',
      'Exact : le taux de réussite cache une perte nette.',
    ),
    quiz: [
      q(
        'Un taux de réussite de 80 % garantit-il un résultat positif ?',
        'Non, si les pertes restantes sont beaucoup plus grosses que les gains',
        'Oui, toujours',
        'Oui, si les frais sont nuls',
        'La rentabilité dépend du montant des gains et des pertes, pas seulement de leur fréquence.',
        0,
      ),
      q(
        'Quelle statistique complète le mieux le taux de réussite ?',
        'Le ratio gain moyen ÷ perte moyenne',
        'Le nombre de favoris',
        'La couleur de l’interface',
        'Le ratio gain/perte indique combien rapporte un gain moyen par rapport à ce que coûte une perte moyenne.',
        0,
      ),
    ],
    summary: ['Le taux de réussite seul ne permet pas de juger une stratégie.', 'Gain moyen, perte moyenne et résultat net se lisent ensemble.', 'Une perte conforme au plan peut être une bonne opération.'],
    keyTerms: [
      { term: 'Gain moyen', definition: 'Montant moyen des opérations gagnantes sur une période.' },
      { term: 'Perte moyenne', definition: 'Montant moyen des opérations perdantes sur une période.' },
    ],
  }),
  L({
    id: 'm18-l2',
    moduleId: 'stats-journal',
    title: 'Échantillon, biais et surinterprétation',
    shortDescription: 'Pourquoi quelques trades ne prouvent pas qu’une stratégie fonctionne.',
    intro:
      'Avec cinq ou dix opérations, le hasard domine : une stratégie médiocre peut sembler excellente et une bonne stratégie décourageante. Pour tirer une conclusion, il faut un échantillon suffisant et des statistiques honnêtes.',
    sections: [
      {
        title: 'La taille de l’échantillon',
        body: [
          'Plus l’échantillon est petit, plus les résultats varient. Il faut souvent plusieurs dizaines, voire une centaine d’opérations pour commencer à distinguer la qualité d’une stratégie de la chance.',
        ],
      },
      {
        title: 'Les biais qui faussent le journal',
        body: [
          'Noter seulement ses bons trades, oublier les frais, modifier son plan après coup ou changer de stratégie après chaque perte fausse l’analyse. Le journal doit contenir toutes les opérations, y compris celles qui ont été coupées en urgence hors plan.',
          'Mieux vaut une statistique imparfaite mais complète qu’un beau taux de réussite obtenu en effaçant les pertes.',
        ],
        bullets: ['Petit échantillon = hasard dominant.', 'Noter toutes les opérations, sans exception.', 'Ne pas changer les règles avant d’avoir assez de données.'],
      },
    ],
    example: {
      title: 'Exemple : 4 trades gagnants sur 4',
      body: [
        'Vous gagnez vos 4 premiers trades. Cela semble excellent, mais avec une stratégie à 50 % de réussite, la probabilité de gagner 4 fois de suite est de 0,5⁴ ≈ 6 % : cela arrive régulièrement.',
        'Il faut continuer à suivre le plan et attendre un échantillon plus large avant de conclure.',
      ],
      takeaway: 'Un bon début ne prouve pas la qualité d’une stratégie ; un mauvais début ne la condamne pas non plus.',
    },
    exercise: ex(
      'Vous avez 8 trades, tous gagnants. Quelle est la conclusion la plus prudente ?',
      'L’échantillon est trop petit pour conclure : continuez à suivre le plan et accumulez des données',
      'La stratégie est garantie rentable à vie',
      'Il faut tripler la taille des positions',
      'Huit trades ne suffisent pas à distinguer la compétence de la chance.',
      'Exact : la prudence statistique s’impose.',
    ),
    quiz: [
      q(
        'Pourquoi un échantillon de 5 trades ne permet-il pas de juger une stratégie ?',
        'Parce que le hasard y joue un rôle trop important',
        'Parce que les frais sont toujours nuls sur 5 trades',
        'Parce que le journal ne fonctionne qu’après 100 trades',
        'Sur un petit nombre d’opérations, la variabilité aléatoire domine le signal.',
        0,
      ),
      q(
        'Quel comportement fausse l’analyse du journal ?',
        'N’y noter que les trades gagnants ou oublier les opérations hors plan',
        'Noter toutes les opérations avec leurs frais',
        'Attendre un échantillon suffisant',
        'Sélectionner les succès crée un biais qui donne une image fausse de la performance.',
        0,
      ),
    ],
    summary: ['Un petit échantillon est dominé par le hasard.', 'Le journal doit inclure toutes les opérations, même hors plan.', 'Ne pas changer de règles avant d’avoir assez de données.'],
    keyTerms: [
      { term: 'Échantillon', definition: 'Nombre d’opérations observées pour évaluer une stratégie.' },
      { term: 'Biais de sélection', definition: 'Tendance à ne retenir que les résultats favorables, qui fausse l’analyse.' },
    ],
  }),
  createDrill('expectancy', { id: 'm18-l3', moduleId: 'stats-journal', title: 'Atelier : espérance et statistiques du journal', seed: 1803 }),
  createDrill('pnl', { id: 'm18-l4', moduleId: 'stats-journal', title: 'Atelier : résultat net enregistré par le journal', seed: 1804 }),
  createDrill('drawdown', { id: 'm18-l5', moduleId: 'stats-journal', title: 'Atelier : drawdown maximal d’une série', seed: 1805 }),
];

export const CURRICULUM_5_MODULES = modules;
export const CURRICULUM_5_LESSONS = lessons;
