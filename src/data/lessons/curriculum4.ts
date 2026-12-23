import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'stocks-deep',
    order: 13,
    title: 'Actions et valorisation',
    shortTitle: 'Actions +++',
    description: 'Résultats, attentes du marché, dividendes et rachats d’actions.',
    illustration: 'shares',
  },
  {
    id: 'crypto-deep',
    order: 14,
    title: 'Crypto et DeFi',
    shortTitle: 'Crypto +++',
    description: 'Clés privées, stablecoins, staking et risques spécifiques aux actifs numériques.',
    illustration: 'crypto',
  },
  {
    id: 'forex-macro',
    order: 15,
    title: 'Forex et macroéconomie',
    shortTitle: 'Macro',
    description: 'Taux d’intérêt, inflation et annonces économiques : ce qui fait bouger les devises.',
    illustration: 'forex',
  },
];

const lessons: Lesson[] = [
  // ── Unité 13 : Actions et valorisation ───────────────────────────────────
  L({
    id: 'm13-l1',
    moduleId: 'stocks-deep',
    title: 'Résultats et attentes : pourquoi le cours baisse parfois sur une bonne nouvelle',
    shortDescription: 'Comprendre l’écart entre les résultats publiés et ce que le marché attendait.',
    intro:
      'Le cours d’une action ne réagit pas seulement à la qualité des résultats, mais à l’écart entre ces résultats et les attentes déjà intégrées dans le prix. Une croissance correcte peut décevoir si le marché attendait mieux.',
    sections: [
      {
        title: 'Le marché anticipe',
        body: [
          'Avant la publication, analystes et investisseurs forment des attentes sur le chiffre d’affaires, la marge et les perspectives. Le prix intègre déjà ces prévisions : seule la surprise, bonne ou mauvaise, provoque un mouvement net.',
          'C’est pour cela qu’une entreprise qui publie un bénéfice en hausse peut voir son action chuter : la hausse était attendue, ou les prévisions futures ont été revues à la baisse.',
        ],
      },
      {
        title: 'Lire au-delà du titre',
        body: [
          'Regardez la qualité de la surprise : croissance récurrente ou élément exceptionnel, marge en amélioration, trésorerie, dette et guidance pour la suite. Un bénéfice gonflé par une vente d’actif unique ne dit pas grand-chose de l’activité.',
        ],
        bullets: ['Le cours réagit à la surprise, pas au niveau absolu.', 'Une bonne nouvelle déjà attendue peut faire baisser le titre.', 'Vérifiez la qualité et la durabilité du résultat.'],
      },
    ],
    example: {
      title: 'Exemple : bénéfice +12 % mais action −7 %',
      body: [
        'Les analystes attendaient une croissance du bénéfice de 20 %. L’entreprise publie +12 % : c’est pourtant une bonne performance, mais inférieure aux attentes.',
        'Le cours ajuste immédiatement ses prévisions à la baisse, même si l’entreprise reste rentable.',
      ],
      takeaway: 'Les attentes du marché font partie du prix : une bonne nouvelle peut décevoir.',
    },
    exercise: ex(
      'Une entreprise publie des résultats en hausse mais inférieurs aux attentes. Que faut-il en conclure ?',
      'Le marché avait déjà intégré de meilleures prévisions : le cours peut baisser malgré la hausse',
      'La baisse du cours est impossible puisque le bénéfice monte',
      'L’entreprise a forcément commis une fraude',
      'La surprise par rapport aux attentes guide la réaction du cours à court terme.',
      'Exact : c’est la surprise qui fait bouger le prix.',
    ),
    quiz: [
      q(
        'Le cours d’une action réagit surtout à…',
        'l’écart entre les résultats publiés et les attentes du marché',
        'la couleur du logo de l’entreprise',
        'la hausse du bénéfice sans tenir compte des attentes',
        'Les attentes sont déjà dans le prix ; seule la surprise provoque un mouvement.',
        0,
      ),
      q(
        'Quel élément doit inciter à la prudence dans une « bonne » publication ?',
        'Un bénéfice gonflé par un élément exceptionnel non récurrent',
        'Une marge stable et récurrente',
        'Une trésorerie solide',
        'Un élément exceptionnel ne se reproduit pas : il ne reflète pas l’activité courante.',
        0,
      ),
    ],
    summary: ['Le prix intègre les attentes avant la publication.', 'Une bonne nouvelle peut décevoir si elle est inférieure aux prévisions.', 'La qualité et la durabilité des résultats comptent plus que le titre.'],
    keyTerms: [
      { term: 'Attentes du marché', definition: 'Prévisions de résultats déjà intégrées dans le cours par les investisseurs.' },
      { term: 'Guidance', definition: 'Prévisions que l’entreprise donne pour ses résultats futurs.' },
    ],
  }),
  L({
    id: 'm13-l2',
    moduleId: 'stocks-deep',
    title: 'Dividendes, rachats d’actions et création de valeur',
    shortDescription: 'Comment une entreprise rend l’argent à ses actionnaires, et ce que cela change.',
    intro:
      'Une entreprise rentable peut réinvestir ses bénéfices ou les rendre à ses actionnaires : dividendes ou rachats d’actions. Chaque choix a des conséquences différentes sur le cours et sur la valeur par action.',
    sections: [
      {
        title: 'Dividende ou rachat d’actions',
        body: [
          'Le dividende verse une partie du bénéfice en liquide aux actionnaires. Le rachat d’actions consiste pour l’entreprise à racheter ses propres titres : le nombre d’actions en circulation diminue, ce qui augmente mécaniquement le bénéfice par action si le bénéfice total reste stable.',
          'Un rachat n’est créateur de valeur que si l’action est achetée à un prix raisonnable ; racheter très cher détruit de la valeur pour les actionnaires qui restent.',
        ],
      },
      {
        title: 'Ce qu’il faut vérifier',
        body: [
          'Un dividende durable doit être couvert par les bénéfices et la trésorerie, pas financé par la dette. À l’inverse, une entreprise qui réinvestit tout pour croître peut être un meilleur choix si les projets sont rentables.',
        ],
        bullets: ['Dividende = versement en liquide.', 'Rachat = réduction du nombre d’actions, BPA mécaniquement plus élevé.', 'Un rachat cher ou un dividende financé par la dette ne crée pas de valeur.'],
      },
    ],
    example: {
      title: 'Exemple : rachat d’actions et BPA',
      body: [
        'Une entreprise gagne 100 M€ avec 100 millions d’actions : BPA = 1 €. Elle rachette 10 millions d’actions et le bénéfice reste 100 M€ : BPA = 100 ÷ 90 = 1,11 €.',
        'Le bénéfice total n’a pas changé, mais chaque action représente une part plus grande de l’entreprise.',
      ],
      takeaway: 'Un rachat réduit le nombre d’actions et augment le BPA, sans créer de bénéfice supplémentaire.',
    },
    exercise: ex(
      'Une entreprise rachète ses propres actions à un prix très élevé. Que peut-il se passer ?',
      'Elle peut détruire de la valeur si l’action était surévaluée au moment du rachat',
      'Elle crée forcément de la valeur',
      'Le nombre d’actions augmente',
      'Racheter cher revient à investir le capital de l’entreprise dans un actif surpayé.',
      'Exact : un rachat n’est créateur de valeur que si le prix payé est raisonnable.',
    ),
    quiz: [
      q(
        'Un rachat d’actions, à bénéfice total constant…',
        'réduit le nombre d’actions et augmente le bénéfice par action',
        'augmente le nombre d’actions',
        'supprime la dette de l’entreprise',
        'Moins d’actions pour le même bénéfice = BPA plus élevé.',
        0,
      ),
      q(
        'Un dividende est considéré comme durable s’il est…',
        'couvert par les bénéfices et la trésorerie de l’entreprise',
        'financé par un nouvel emprunt chaque année',
        'versé alors que l’entreprise perd de l’argent',
        'Un dividende financé par la dette n’est pas soutenable.',
        0,
      ),
    ],
    summary: ['Dividendes et rachats d’actions sont deux façons de rendre le capital.', 'Un rachat augmente le BPA en réduisant le nombre d’actions.', 'La création de valeur dépend du prix payé et de la durabilité du versement.'],
    keyTerms: [
      { term: 'Rachat d’actions', definition: 'Opération par laquelle une entreprise rachète ses propres titres en Bourse.' },
      { term: 'Bénéfice par action (BPA)', definition: 'Bénéfice net divisé par le nombre d’actions en circulation.' },
    ],
  }),
  createDrill('per', { id: 'm13-l3', moduleId: 'stocks-deep', title: 'Atelier : PER et bénéfice par action', seed: 1303 }),
  createDrill('yield', { id: 'm13-l4', moduleId: 'stocks-deep', title: 'Atelier : rendement d’un dividende', seed: 1304 }),
  createDrill('compound', { id: 'm13-l5', moduleId: 'stocks-deep', title: 'Atelier : dividendes réinvestis et intérêts composés', seed: 1305 }),

  // ── Unité 14 : Crypto et DeFi ────────────────────────────────────────────
  L({
    id: 'm14-l1',
    moduleId: 'crypto-deep',
    title: 'Wallets, clés privées et garde des actifs',
    shortDescription: 'Qui contrôle vraiment vos cryptomonnaies ?',
    intro:
      'En crypto, la propriété repose sur une clé privée : une longue suite de caractères qui permet de signer des transactions. Celui qui détient la clé contrôle les actifs. C’est le sens de l’adage « not your keys, not your coins ».',
    sections: [
      {
        title: 'Clé privée et clé publique',
        body: [
          'Une clé publique permet de recevoir des fonds ; la clé privée correspondante permet de les envoyer. Un wallet non custodial stocke la clé privée chez vous, tandis qu’un compte sur une plateforme d’échange la détient pour votre compte.',
        ],
      },
      {
        title: 'Le risque de la plateforme',
        body: [
          'Si vos actifs sont sur une plateforme, vous avez une créance sur elle, pas un contrôle direct. Une faillite, un piratage ou un gel des retraits peut vous empêcher de récupérer vos fonds. À l’inverse, perdre sa clé privée sur un wallet personnel signifie perdre définitivement l’accès.',
        ],
        bullets: ['Clé privée = contrôle total des actifs.', 'Plateforme = risque de contrepartie.', 'Une clé perdue ne peut pas être récupérée par un service client.'],
      },
    ],
    example: {
      title: 'Exemple : plateforme en faillite',
      body: [
        'Un utilisateur laisse 2 BTC sur une plateforme d’échange. La société fait faillite : ses BTC deviennent une simple créance dans une procédure collective, sans garantie de remboursement intégral.',
        'S’il les avait transférés sur son wallet personnel, il aurait conservé l’accès à ses clés, à condition de les sécuriser.',
      ],
      takeaway: 'Détenir ses clés privées donne le contrôle, mais aussi la responsabilité de leur sécurité.',
    },
    exercise: ex(
      'Que signifie « not your keys, not your coins » ?',
      'Si une plateforme détient vos clés privées, vous ne contrôlez pas directement vos actifs',
      'Les cryptomonnaies n’existent pas sans banque',
      'Il faut partager sa clé privée avec ses amis',
      'Sans clé privée, vous dépendez de la plateforme pour récupérer vos fonds.',
      'Exact : le contrôle passe par la clé privée.',
    ),
    quiz: [
      q(
        'La clé privée d’un wallet sert à…',
        'signer les transactions et prouver la propriété des actifs',
        'afficher le solde uniquement',
        'payer des frais de courtage',
        'La clé privée autorise les transferts : la divulguer revient à donner accès à ses fonds.',
        0,
      ),
      q(
        'Quel est le principal risque d’un wallet personnel (non custodial) ?',
        'Perdre la clé privée ou se la faire voler, sans recours possible',
        'Les frais de garde obligatoires',
        'L’impossibilité de recevoir des fonds',
        'Personne ne peut récupérer une clé perdue : la sécurité repose entièrement sur l’utilisateur.',
        0,
      ),
    ],
    summary: ['La clé privée donne le contrôle des actifs.', 'Une plateforme d’échange introduit un risque de contrepartie.', 'Un wallet personnel exige une sauvegarde rigoureuse de la clé.'],
    keyTerms: [
      { term: 'Clé privée', definition: 'Code secret qui permet de signer des transactions et de contrôler des actifs numériques.' },
      { term: 'Custody (garde)', definition: 'Responsabilité de conserver et sécuriser les clés privées des actifs.' },
    ],
  }),
  L({
    id: 'm14-l2',
    moduleId: 'crypto-deep',
    title: 'Stablecoins, staking et risques de plateforme',
    shortDescription: 'Comprendre les rendements « garantis » et les risques cachés des actifs numériques.',
    intro:
      'Stablecoins, staking et comptes rémunérés promettent stabilité ou rendement. Derrière chaque promesse se cachent des risques précis : réserve de garantie, contrepartie, liquidité et réglementation.',
    sections: [
      {
        title: 'Stablecoins : une stabilité conditionnelle',
        body: [
          'Un stablecoin cherche à valoir 1 unité monétaire en s’adossant à des réserves (dépôts bancaires, bons du Trésor) ou à un mécanisme algorithmique. Si les réserves sont insuffisantes ou si la confiance s’effondre, le prix peut passer durablement sous 1 : c’est le risque de dépeg.',
        ],
      },
      {
        title: 'Staking et rendements',
        body: [
          'Le staking consiste à immobiliser des cryptomonnaies pour contribuer à la sécurité d’un réseau en échange d’une rémunération. Le rendement n’est pas gratuit : le jeton peut fortement baisser pendant la période, et une partie des actifs peut être bloquée.',
          'Quand un rendement est présenté comme élevé et « sans risque », le risque est souvent masqué : contrepartie de la plateforme, prêt de vos actifs à des tiers ou mécanisme de rémunération non durable.',
        ],
        bullets: ['Stablecoin = promesse de parité, pas garantie absolue.', 'Staking = rendement en jetons exposé à la volatilité.', 'Rendement anormalement élevé = risque à identifier.'],
      },
    ],
    example: {
      title: 'Exemple : un rendement de 12 % sur un stablecoin',
      body: [
        'Une plateforme propose 12 % par an sur un stablecoin. Ce taux dépasse largement les taux sans risque : il rémunère un risque, par exemple le prêt de vos actifs ou la solvabilité de la plateforme.',
        'Si la plateforme gèle les retraits, le rendement affiché ne compense pas la perte du capital.',
      ],
      takeaway: 'Un rendement supérieur au taux sans risque rémunère toujours un risque qu’il faut identifier.',
    },
    exercise: ex(
      'Pourquoi un stablecoin peut-il perdre sa parité avec l’euro ou le dollar ?',
      'Si la confiance baisse ou si les réserves qui le garantissent sont insuffisantes ou illiquides',
      'Parce qu’il est toujours garanti par une banque centrale',
      'Parce que son prix est fixé par le staking',
      'La parité repose sur la qualité des réserves et la confiance : elle peut se briser.',
      'Exact : le dépeg est le risque principal d’un stablecoin.',
    ),
    quiz: [
      q(
        'Le staking consiste à…',
        'immobiliser des cryptomonnaies pour sécuriser un réseau en échange d’une rémunération',
        'emprunter de l’argent à une banque',
        'acheter des actions technologiques',
        'Les jetons sont bloqués et rémunérés, avec un risque de baisse de leur valeur.',
        0,
      ),
      q(
        'Un rendement très élevé sur un actif numérique doit être considéré comme…',
        'la contrepartie d’un risque élevé, pas comme une garantie',
        'une preuve d’absence de risque',
        'un rendement sans contrepartie',
        'Plus le rendement promis est élevé, plus le risque sous-jacent est généralement important.',
        0,
      ),
    ],
    summary: ['Un stablecoin peut se déprécier si ses réserves ou la confiance faiblissent.', 'Le staking offre un rendement exposé à la volatilité et au blocage.', 'Un rendement élevé cache toujours un risque de contrepartie ou de marché.'],
    keyTerms: [
      { term: 'Stablecoin', definition: 'Actif numérique conçu pour maintenir une parité avec une monnaie, souvent le dollar.' },
      { term: 'Dépeg', definition: 'Perte durable de la parité d’un stablecoin avec sa monnaie de référence.' },
    ],
  }),
  createDrill('fx', { id: 'm14-l3', moduleId: 'crypto-deep', title: 'Atelier : convertir une position en dollars', seed: 1403 }),
  createDrill('drawdown', { id: 'm14-l4', moduleId: 'crypto-deep', title: 'Atelier : volatilité crypto et récupération', seed: 1404 }),
  createDrill('avg', { id: 'm14-l5', moduleId: 'crypto-deep', title: 'Atelier : renforcer une position et calculer le prix moyen', seed: 1405 }),

  // ── Unité 15 : Forex et macroéconomie ────────────────────────────────────
  L({
    id: 'm15-l1',
    moduleId: 'forex-macro',
    title: 'Taux d’intérêt, inflation et devises',
    shortDescription: 'Comprendre pourquoi les banques centrales font bouger le Forex.',
    intro:
      'Les devises réagissent d’abord aux taux d’intérêt et à l’inflation. Une hausse des taux dans un pays attire les capitaux à la recherche de rendement et soutient généralement sa monnaie.',
    sections: [
      {
        title: 'Le lien taux–devise',
        body: [
          'Quand une banque centrale relève ses taux directeurs, les placements dans sa monnaie rapportent davantage. La demande de cette devise augmente, ce qui la fait généralement s’apprécier. À l’inverse, des taux plus bas la rendent moins attractive.',
          'L’inflation joue un rôle central : une inflation élevée pousse souvent la banque centrale à monter les taux, mais elle érode aussi le pouvoir d’achat de la monnaie. Les marchés regardent surtout l’écart entre les taux des deux devises d’une paire.',
        ],
      },
      {
        title: 'Anticiper plutôt que constater',
        body: [
          'Les décisions de taux sont largement anticipées. Si la banque centrale augmente ses taux comme prévu, la devise bouge peu ; si elle surprend en étant plus stricte ou plus souple, le mouvement peut être brutal.',
        ],
        bullets: ['Des taux plus élevés attirent les capitaux et soutiennent la devise.', 'Ce qui compte, c’est l’écart de taux entre les deux devises.', 'La surprise par rapport aux attentes provoque les plus grands mouvements.'],
      },
    ],
    example: {
      title: 'Exemple : hausse inattendue des taux',
      body: [
        'La banque centrale européenne relève ses taux alors que le marché n’attendait aucun changement. L’euro monte face au dollar car les placements en euros deviennent plus rémunérateurs.',
        'Si la hausse avait été annoncée et intégrée, l’euro n’aurait presque pas réagi.',
      ],
      takeaway: 'Une devise bouge surtout quand la décision de taux s’écarte de ce qui était attendu.',
    },
    exercise: ex(
      'Une banque centrale relève fortement ses taux d’intérêt. Effet le plus probable sur sa devise à court terme ?',
      'Elle tend à s’apprécier car les placements dans cette devise deviennent plus rémunérateurs',
      'Elle s’effondre automatiquement',
      'Aucun effet, les taux n’ont aucun lien avec les devises',
      'Des taux plus élevés attirent les capitaux et augmentent la demande de la devise.',
      'Exact : la hausse des taux soutient généralement la devise.',
    ),
    quiz: [
      q(
        'Une hausse des taux d’intérêt dans un pays tend à…',
        'soutenir sa devise en attirant les capitaux',
        'faire baisser sa devise',
        'faire disparaître l’inflation le jour même',
        'Des taux plus élevés offrent un meilleur rendement aux détenteurs de la devise.',
        0,
      ),
      q(
        'Pourquoi le marché réagit-il surtout à la surprise lors d’une décision de taux ?',
        'Parce que la décision attendue est déjà intégrée dans le prix',
        'Parce que les taux ne changent jamais',
        'Parce que les banques centrales cachent leurs décisions',
        'Seul l’écart entre la décision et les attentes apporte une information nouvelle.',
        0,
      ),
    ],
    summary: ['Les taux d’intérêt influencent la demande de devises.', 'Les marchés regardent l’écart de taux et les décisions anticipées.', 'Les surprises de politique monétaire provoquent les mouvements les plus forts.'],
    keyTerms: [
      { term: 'Taux directeur', definition: 'Taux d’intérêt fixé par une banque centrale pour orienter le coût de l’argent.' },
      { term: 'Politique monétaire', definition: 'Ensemble des décisions d’une banque centrale sur les taux et la liquidité.' },
    ],
  }),
  L({
    id: 'm15-l2',
    moduleId: 'forex-macro',
    title: 'Annonces économiques : lire le calendrier sans se brûler',
    shortDescription: 'Inflation, emploi et PIB : pourquoi la volatilité explose à certaines heures.',
    intro:
      'Chaque semaine, des statistiques économiques sont publiées : inflation, emploi, croissance, décisions de banques centrales. Elles peuvent provoquer des mouvements très rapides, surtout si le chiffre surprend.',
    sections: [
      {
        title: 'Les publications qui comptent',
        body: [
          'L’inflation (IPC), les chiffres de l’emploi américain et les décisions de taux sont les plus suivies car ils orientent les anticipations de politique monétaire. Un chiffre loin des prévisions peut faire varier une devise de plusieurs dixièmes de pourcent en quelques minutes.',
        ],
      },
      {
        title: 'Gérer le risque autour des annonces',
        body: [
          'Juste avant une annonce majeure, la liquidité peut se raréfier et le spread s’élargir. Les stops peuvent être exécutés à des prix très éloignés du niveau prévu. Réduire la taille, élargir la perspective ou rester à l’écart sont des choix de gestion du risque.',
          'Ne pas confondre le chiffre et la réaction : un bon chiffre peut faire baisser une devise si le marché attendait encore mieux.',
        ],
        bullets: ['Inflation, emploi et taux sont les publications les plus sensibles.', 'Le spread et le glissement augmentent autour des annonces.', 'La réaction dépend de la surprise, pas du chiffre seul.'],
      },
    ],
    example: {
      title: 'Exemple : emploi américain très supérieur aux attentes',
      body: [
        'Les créations d’emplois dépassent largement les prévisions. Le marché anticipe des taux plus élevés plus longtemps : le dollar monte rapidement face à l’euro.',
        'Un ordre avec un stop très proche aurait pu être déclenché par la mèche avant que le mouvement se stabilise.',
      ],
      takeaway: 'Autour d’une annonce majeure, le risque d’exécution augmente autant que le risque de direction.',
    },
    exercise: ex(
      'Que faire généralement avant la publication d’une statistique économique majeure ?',
      'Réduire la taille de position ou attendre la publication pour éviter le glissement et la volatilité',
      'Augmenter fortement la taille pour profiter du mouvement',
      'Supprimer tous les stops',
      'La volatilité et l’élargissement du spread autour des annonces augmentent le risque d’exécution.',
      'Exact : la prudence avant une annonce majeure est une règle de gestion du risque.',
    ),
    quiz: [
      q(
        'Pourquoi le spread peut-il s’élargir juste avant une annonce économique majeure ?',
        'Parce que la liquidité diminue et que les teneurs de marché se protègent de l’incertitude',
        'Parce que les banques centrales ferment le marché',
        'Parce que les frais de courtage sont supprimés',
        'Moins de participants et plus d’incertitude élargissent la fourchette achat-vente.',
        0,
      ),
      q(
        'Un chiffre économique supérieur aux attentes fait toujours monter la devise concernée.',
        'Faux : la réaction dépend des attentes de politique monétaire et du contexte',
        'Vrai dans tous les cas',
        'Vrai uniquement le week-end',
        'Le marché peut avoir anticipé mieux, ou interpréter différemment le chiffre.',
        1,
      ),
    ],
    summary: ['Les annonces majeures peuvent provoquer des mouvements très rapides.', 'La liquidité baisse et le spread s’élargit autour de ces publications.', 'La surprise par rapport aux attentes guide la réaction.'],
    keyTerms: [
      { term: 'Calendrier économique', definition: 'Liste datée des publications de statistiques et décisions susceptibles de faire bouger les marchés.' },
      { term: 'Volatilité d’annonce', definition: 'Forte variation de prix observée autour d’une publication économique.' },
    ],
  }),
  createDrill('fx', { id: 'm15-l3', moduleId: 'forex-macro', title: 'Atelier : convertir un portefeuille multidevise', seed: 1503 }),
  createDrill('compound', { id: 'm15-l4', moduleId: 'forex-macro', title: 'Atelier : intérêts composés sur plusieurs années', seed: 1504 }),
  createDrill('rr', { id: 'm15-l5', moduleId: 'forex-macro', title: 'Atelier : plan de trade avant une annonce', seed: 1505 }),
];

export const CURRICULUM_4_MODULES = modules;
export const CURRICULUM_4_LESSONS = lessons;
