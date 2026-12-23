import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'review-1',
    order: 25,
    title: 'Révision : marchés et bases',
    shortTitle: 'Révision 1',
    description: 'Actions, obligations, ETF, indices, ordres, frais : tout ce qu’il faut savoir sans hésiter.',
    illustration: 'shares',
  },
  {
    id: 'review-2',
    order: 26,
    title: 'Révision : graphiques et risque',
    shortTitle: 'Révision 2',
    description: 'Tendances, figures, chandeliers, stops et dimensionnement : les réflexes essentiels.',
    illustration: 'chart',
  },
  {
    id: 'review-3',
    order: 27,
    title: 'Révision : psychologie et stratégies',
    shortTitle: 'Révision 3',
    description: 'Biais émotionnels, discipline, suivi de tendance et retour à la moyenne.',
    illustration: 'thinking',
  },
];

const lessons: Lesson[] = [
  // ── Unité 25 : Révision marchés et bases ─────────────────────────────────
  L({
    id: 'm25-l1',
    moduleId: 'review-1',
    title: 'Révision : actions, obligations, ETF et indices',
    shortDescription: 'Distinguer propriété, prêt, panier et mesure de marché.',
    intro:
      'Avant de passer aux stratégies, il faut distinguer sans hésiter les grands types d’actifs : une action est une part de propriété, une obligation est un prêt, un ETF est un panier négociable et un indice est une mesure statistique.',
    sections: [
      {
        title: 'Propriété ou prêt',
        body: [
          'L’actionnaire possède une fraction de l’entreprise et profite de ses bénéfices et de sa croissance. Le détenteur d’une obligation prête de l’argent à une entreprise ou à un État en échange d’intérêts et d’un remboursement : il est créancier, pas copropriétaire.',
        ],
      },
      {
        title: 'Panier et indice',
        body: [
          'Un ETF est un fonds coté qui réplique généralement un indice : il permet d’acheter un panier diversifié en une seule opération. L’indice lui-même n’est pas un actif achetables directement ; c’est un thermomètre du marché.',
        ],
        bullets: ['Action = propriété ; obligation = prêt.', 'ETF = panier négociable en Bourse.', 'Indice = mesure de performance, pas un titre à acheter directement.'],
      },
    ],
    example: {
      title: 'Exemple : exposer 1 000 € au marché américain',
      body: [
        'Acheter une seule action américaine concentre 1 000 € sur une entreprise. Acheter un ETF S&P 500 répartit la même somme sur des centaines d’entreprises.',
        'L’ETF réduit le risque spécifique, mais reste exposé au risque de marché et au change.',
      ],
      takeaway: 'Chaque support correspond à un type de risque différent : propriété, prêt, panier large ou simple mesure.',
    },
    exercise: ex(
      'Quel actif représente un prêt accordé à une entreprise ou à un État ?',
      'Une obligation',
      'Une action',
      'Un indice boursier',
      'Une obligation est un titre de dette : son détenteur prête de l’argent en échange d’intérêts.',
      'Exact : l’obligation est un prêt, l’action une part de propriété.',
    ),
    quiz: [
      q(
        'Un ETF indiciel permet surtout…',
        'd’acheter un panier diversifié qui réplique un indice en une seule opération',
        'de garantir un rendement fixe',
        'd’acheter un indice directement à son niveau',
        'L’ETF est un fonds coté qui suit un indice et diversifie instantanément.',
        0,
      ),
      q(
        'Un indice boursier comme le CAC 40…',
        'mesure la performance d’un panier d’actions mais n’est pas achetables directement',
        'est une action de l’entreprise TotalEnergies',
        'verse un dividende garanti',
        'L’indice est une mesure statistique ; on l’investit via des ETF ou des dérivés.',
        0,
      ),
    ],
    summary: ['Action = part de propriété ; obligation = prêt rémunéré.', 'ETF = panier diversifié coté qui suit un indice.', 'Indice = mesure de performance, pas un actif direct.'],
    keyTerms: [
      { term: 'Obligation', definition: 'Titre de dette représentant un prêt à une entreprise ou à une collectivité.' },
      { term: 'ETF', definition: 'Fonds négocié en Bourse qui réplique généralement un indice.' },
    ],
  }),
  L({
    id: 'm25-l2',
    moduleId: 'review-1',
    title: 'Révision : ordres, frais et exécution',
    shortDescription: 'Choisir le bon ordre et intégrer tous les coûts.',
    intro:
      'Un ordre au marché privilégie l’exécution, un ordre limite privilégie le prix. Entre le prix affiché et le résultat net s’ajoutent les frais de courtage, le spread et le glissement.',
    sections: [
      {
        title: 'Choisir son ordre',
        body: [
          'Pour entrer à un prix planifié, l’ordre limite évite de payer trop cher, au risque de ne pas être exécuté. Pour sortir rapidement, l’ordre au marché ou un stop-loss augmente la certitude d’exécution, sans garantir le prix exact.',
        ],
      },
      {
        title: 'Le coût réel d’un aller-retour',
        body: [
          'Prenons l’exemple de 0,10 % prélevés à l’achat et 0,10 % à la vente, soit environ 0,20 % pour un aller-retour, auxquels s’ajoutent en conditions réelles le spread et le glissement. Un gain brut inférieur à ces coûts devient une perte nette.',
        ],
        bullets: ['Limite = prix contrôlé, exécution incertaine.', 'Marché = exécution rapide, prix incertain.', 'Aller-retour : environ 0,20 % de coûts avec 0,10 % par ordre.'],
      },
    ],
    example: {
      title: 'Exemple : ordre limite contre ordre au marché',
      body: [
        'Le titre cote 50,00 € avec un ask à 50,05 €. Un ordre au marché achète à 50,05 € ou plus. Un ordre limite à 49,80 € attend un repli et peut ne jamais être exécuté.',
        'Le choix dépend de la priorité : prix ou certitude.',
      ],
      takeaway: 'Le bon ordre dépend de l’objectif ; aucun n’est meilleur dans tous les cas.',
    },
    exercise: ex(
      'Vous voulez acheter une action sans jamais payer plus de 48 €. Quel ordre utiliser ?',
      'Un ordre limite d’achat à 48 €',
      'Un ordre au marché',
      'Un ordre stop de vente à 48 €',
      'L’ordre limite d’achat garantit un prix maximum de 48 €, avec un risque de non-exécution.',
      'Exact : l’ordre limite contrôle le prix payé.',
    ),
    quiz: [
      q(
        'Quel est le coût minimal approximatif d’un aller-retour avec 0,10 % de frais par ordre (sans compter le spread) ?',
        'Environ 0,20 % du montant',
        'Environ 0,10 % du montant',
        'Environ 2 % du montant',
        'Chaque ordre coûte 0,10 % : l’aller-retour coûte environ 0,20 %.',
        0,
      ),
      q(
        'Pourquoi le glissement augmente-t-il sur un actif peu liquide ?',
        'Parce qu’un ordre important parcourt plusieurs niveaux de prix faute de contrepartie suffisante',
        'Parce que les frais sont plus faibles',
        'Parce que le prix est fixé par la banque centrale',
        'Le manque de liquidité oblige à exécuter à des prix moins favorables.',
        0,
      ),
    ],
    summary: ['Ordre limite = prix contrôlé ; ordre au marché = exécution rapide.', 'Un aller-retour coûte au moins environ 0,20 % avec 0,10 % de frais par ordre.', 'Spread et glissement s’ajoutent en conditions réelles.'],
    keyTerms: [
      { term: 'Ordre limite', definition: 'Ordre qui ne s’exécute qu’à un prix égal ou meilleur que le prix fixé.' },
      { term: 'Glissement', definition: 'Écart entre le prix attendu et le prix réellement exécuté.' },
    ],
  }),
  createDrill('size', { id: 'm25-l3', moduleId: 'review-1', title: 'Atelier de révision : taille de position', seed: 2503 }),
  createDrill('fees', { id: 'm25-l4', moduleId: 'review-1', title: 'Atelier de révision : frais d’un aller-retour', seed: 2504 }),
  createDrill('pnl', { id: 'm25-l5', moduleId: 'review-1', title: 'Atelier de révision : résultat net', seed: 2505 }),

  // ── Unité 26 : Révision graphiques et risque ─────────────────────────────
  L({
    id: 'm26-l1',
    moduleId: 'review-2',
    title: 'Révision : chandeliers, tendances et figures',
    shortDescription: 'Relire les bases du graphique sans se perdre dans les détails.',
    intro:
      'Un graphique en chandeliers raconte la bataille entre acheteurs et vendeurs : ouverture, plus haut, plus bas et clôture. La tendance, les niveaux clés et le volume donnent le contexte dans lequel une figure prend son sens.',
    sections: [
      {
        title: 'Lire une bougie',
        body: [
          'Une bougie verte indique une clôture supérieure à l’ouverture (les acheteurs ont dominé sur la période) ; une bougie rouge, l’inverse. Les mèches montrent les extrêmes atteints puis rejetés.',
        ],
      },
      {
        title: 'Contexte avant figure',
        body: [
          'Une même figure n’a pas la même valeur selon la tendance et le volume. Une cassure avec volume dans le sens de la tendance est plus fiable qu’un drapeau isolé sans participation. Les supports et résistances sont des zones, pas des lignes parfaites.',
        ],
        bullets: ['Vert : clôture > ouverture. Rouge : clôture < ouverture.', 'Une figure se lit avec la tendance et le volume.', 'Support et résistance sont des zones.'],
      },
    ],
    example: {
      title: 'Exemple : une bougie verte avec longue mèche haute',
      body: [
        'Le prix a ouvert à 50 €, monté jusqu’à 56 € puis clôturé à 51 € : la bougie est verte, mais la longue mèche haute montre que les vendeurs ont repoussé le prix.',
        'Le signal est moins fort qu’une bougie verte qui clôture près de son plus haut.',
      ],
      takeaway: 'La forme complète de la bougie compte autant que sa couleur.',
    },
    exercise: ex(
      'Que signifie une bougie verte ?',
      'La clôture est supérieure à l’ouverture : les acheteurs ont dominé sur la période',
      'Le prix a baissé sur la période',
      'Le volume a été nul',
      'Une bougie verte va de l’ouverture vers une clôture plus haute.',
      'Exact : vert = clôture au-dessus de l’ouverture.',
    ),
    quiz: [
      q(
        'Un support est…',
        'une zone où la baisse a tendance à s’arrêter car les acheteurs reviennent',
        'une zone où le prix monte toujours de 10 %',
        'un indicateur calculé sur 200 jours',
        'Le support est une zone de demande où le prix rebondit souvent.',
        0,
      ),
      q(
        'Pourquoi une cassure accompagnée d’un fort volume est-elle plus fiable ?',
        'Parce qu’elle montre une participation réelle des acheteurs ou vendeurs',
        'Parce que le volume empêche les faux signaux à coup sûr',
        'Parce que le prix devient plus lent',
        'Le volume confirme l’intérêt du marché ; ce n’est pas une garantie absolue.',
        0,
      ),
    ],
    summary: ['Une bougie donne ouverture, plus haut, plus bas et clôture.', 'Le vert signifie clôture > ouverture.', 'Tendance, niveaux et volume donnent le contexte d’une figure.'],
    keyTerms: [
      { term: 'Chandelier japonais', definition: 'Représentation graphique d’une période avec ouverture, plus haut, plus bas et clôture.' },
      { term: 'Support', definition: 'Zone de prix où la demande a tendance à arrêter la baisse.' },
    ],
  }),
  L({
    id: 'm26-l2',
    moduleId: 'review-2',
    title: 'Révision : stop-loss, taille de position et ratio',
    shortDescription: 'Appliquer les trois calculs qui protègent le capital.',
    intro:
      'Avant chaque opération, trois calculs reviennent : où placer le stop-loss (niveau d’invalidation), combien d’unités acheter pour risquer un pourcentage fixe du capital, et quel gain visé par rapport au risque pris.',
    sections: [
      {
        title: 'Les trois calculs',
        body: [
          'Le stop-loss se place au niveau où le scénario est faux, pas à un montant arbitraire. La quantité se déduit du risque : (capital × risque %) ÷ distance entrée-stop. Le ratio se vérifie ensuite : (objectif − entrée) ÷ (entrée − stop).',
          'Si le ratio est trop faible ou la quantité absurde, le trade est écarté. Le calcul n’est pas une formalité : il filtre les mauvaises opérations.',
        ],
        bullets: ['Stop = niveau d’invalidation du scénario.', 'Quantité = risque en € ÷ distance au stop.', 'Ratio = gain visé ÷ risque.'],
      },
    ],
    example: {
      title: 'Exemple : 5 000 € de capital, risque 1 %',
      body: [
        'Risque accepté : 5 000 × 1 % = 50 €. Entrée à 50 €, stop à 45 € : distance de 5 €. Quantité = 50 ÷ 5 = 10 actions.',
        'Avec un objectif à 60 €, le ratio vaut (60 − 50) ÷ (50 − 45) = 2 pour 1.',
      ],
      takeaway: 'Le risque en euros détermine la quantité ; le stop et l’objectif se fixent d’abord sur le graphique.',
    },
    exercise: ex(
      'Capital de 5 000 €, risque de 1 % par opération. Entrée à 50 €, stop à 45 €. Quelle quantité acheter ?',
      '10 actions',
      '50 actions',
      '100 actions',
      'Risque accepté = 50 €. Distance au stop = 5 €. Quantité = 50 ÷ 5 = 10 actions.',
      'Exact : 50 € ÷ 5 € = 10 actions.',
    ),
    quiz: [
      q(
        'Où faut-il placer le stop-loss ?',
        'Au niveau où le scénario d’opération est invalidé par le marché',
        'Toujours à 1 % sous le prix d’entrée',
        'Le plus loin possible pour ne pas être touché',
        'Le stop se place sur un niveau technique ou logique qui invalide le scénario, puis la taille s’ajuste.',
        0,
      ),
      q(
        'À risque en euros constant, comment évolue la quantité si le stop est plus éloigné de l’entrée ?',
        'Elle diminue',
        'Elle augmente',
        'Elle ne change pas',
        'Risque en euros ÷ distance plus grande = quantité plus petite.',
        0,
      ),
    ],
    summary: ['Le stop se place sur un niveau d’invalidation.', 'La quantité se calcule à partir du risque en euros.', 'Le ratio rendement/risque valide le plan avant l’entrée.'],
    keyTerms: [
      { term: 'Stop-loss', definition: 'Niveau de sortie qui limite la perte quand le scénario est invalidé.' },
      { term: 'Distance au stop', definition: 'Écart entre le prix d’entrée et le stop, utilisé pour calculer la quantité.' },
    ],
  }),
  createDrill('rr', { id: 'm26-l3', moduleId: 'review-2', title: 'Atelier de révision : ratio risque/rendement', seed: 2603 }),
  createDrill('drawdown', { id: 'm26-l4', moduleId: 'review-2', title: 'Atelier de révision : drawdown', seed: 2604 }),
  createDrill('size', { id: 'm26-l5', moduleId: 'review-2', title: 'Atelier de révision : dimensionnement', seed: 2605 }),

  // ── Unité 27 : Révision psychologie et stratégies ────────────────────────
  L({
    id: 'm27-l1',
    moduleId: 'review-3',
    title: 'Révision : biais émotionnels et discipline',
    shortDescription: 'Reconnaître FOMO, vengeance et mauvaise évaluation du hasard.',
    intro:
      'Les erreurs les plus coûteuses ne viennent pas d’un manque de connaissance mais de décisions prises sous émotion : courir après une hausse, se venger après une perte, croire qu’un gain est « dû » après une série.',
    sections: [
      {
        title: 'Les trois pièges',
        body: [
          'Le FOMO pousse à acheter tard sans plan. Le trade de vengeance pousse à reprendre immédiatement une position après une perte, souvent plus grosse. Le sophisme du joueur pousse à augmenter la taille parce qu’une victoire serait « due ».',
        ],
      },
      {
        title: 'Le plan et la pause',
        body: [
          'La parade est toujours la même : un plan écrit, une pause après une perte, une taille de position fixée par le risque. On juge la qualité d’une décision sur le respect du plan, pas sur son résultat immédiat.',
        ],
        bullets: ['FOMO = acheter tard sans plan.', 'Vengeance = reprendre pour se refaire.', 'Un trade conforme au plan reste une bonne décision même s’il perd.'],
      },
    ],
    example: {
      title: 'Exemple : un trade perdant bien exécuté',
      body: [
        'Vous achetez selon votre plan, le stop est touché : vous perdez exactement 1 % du capital, comme prévu. Le trade est une bonne décision, car le risque était contrôlé.',
        'Un trade gagnant pris hors plan pour 5 % du capital est au contraire une mauvaise décision, même si le résultat est positif.',
      ],
      takeaway: 'La qualité d’une décision se mesure au plan et au risque, pas au gain du jour.',
    },
    exercise: ex(
      'Un trade respecte toutes les règles du plan mais le stop est touché. Comment le juger ?',
      'C’est une bonne décision : la perte était prévue et limitée',
      'C’est une faute grave, il fallait retirer le stop',
      'Il faut immédiatement doubler la position suivante',
      'Le processus était correct : une perte fait partie du métier et le risque était contrôlé.',
      'Exact : la discipline se juge sur le processus, pas sur le résultat d’un trade.',
    ),
    quiz: [
      q(
        'Quel comportement caractérise le trade de vengeance ?',
        'Reprendre position immédiatement, souvent plus gros, pour effacer une perte',
        'Attendre le lendemain et relire son plan',
        'Placer un stop-loss',
        'Le revenge trading est une réaction émotionnelle qui augmente le risque.',
        0,
      ),
      q(
        'Pourquoi un trade gagnant hors plan peut-il être une mauvaise décision ?',
        'Parce qu’il a exposé le capital à un risque non contrôlé, même si le résultat a été favorable',
        'Parce que gagner de l’argent est toujours mauvais',
        'Parce qu’il respecte le plan',
        'Le hasard peut récompenser une mauvaise prise de risque : cela ne la rend pas saine.',
        0,
      ),
    ],
    summary: ['FOMO, vengeance et sophisme du joueur poussent à augmenter le risque.', 'Le plan et la pause protègent la décision.', 'On juge le processus, pas le résultat d’un seul trade.'],
    keyTerms: [
      { term: 'Discipline', definition: 'Application constante des règles définies dans le plan, indépendamment des émotions.' },
      { term: 'Biais émotionnel', definition: 'Erreur de décision causée par une émotion comme la peur, la colère ou l’euphorie.' },
    ],
  }),
  L({
    id: 'm27-l2',
    moduleId: 'review-3',
    title: 'Révision : suivi de tendance et retour à la moyenne',
    shortDescription: 'Adapter la stratégie au régime du marché.',
    intro:
      'Le suivi de tendance et le retour à la moyenne fonctionnent dans des environnements opposés. Le premier gagne dans les tendances fortes avec peu de réussites et de gros gains ; le second gagne dans les ranges avec beaucoup de petites réussites, mais redoute les cassures.',
    sections: [
      {
        title: 'Deux logiques opposées',
        body: [
          'En tendance, acheter les cassures et laisser courir les gains est logique. En range, acheter près du support et vendre près de la résistance est logique. Utiliser la mauvaise stratégie dans le mauvais régime mène aux pertes répétées.',
        ],
      },
      {
        title: 'Toujours un stop',
        body: [
          'Quelle que soit la stratégie, le stop-loss matérialise l’erreur possible : sous le support en range, sous la figure en tendance. Sans stop, la sortie de range ou le retournement de tendance devient une perte incontrôlée.',
        ],
        bullets: ['Tendance : suivre la direction, laisser courir.', 'Range : acheter bas, vendre haut.', 'Le stop est indispensable dans les deux cas.'],
      },
    ],
    example: {
      title: 'Exemple : range 80–90 € et sortie à 78 €',
      body: [
        'Une stratégie de retour à la moyenne achète à 81 € avec un stop à 78 €. Le prix casse le support : le stop limite la perte à 3 € par action.',
        'Sans stop, la position aurait pu subir une baisse de 30 % si la nouvelle tendance baissière s’installait.',
      ],
      takeaway: 'La stratégie dépend du régime de marché ; le stop reste la protection commune.',
    },
    exercise: ex(
      'Dans un marché qui oscille entre 80 € et 90 € depuis des mois, quelle approche est la plus cohérente ?',
      'Un retour à la moyenne avec achat près du support et stop sous 80 €',
      'Un suivi de tendance qui achète chaque cassure au-dessus de 90 €',
      'Une martingale sans stop',
      'En range, le retour à la moyenne exploite les oscillations, avec un stop pour se protéger d’une cassure.',
      'Exact : range = retour à la moyenne avec stop strict.',
    ),
    quiz: [
      q(
        'Quel est le profil typique du suivi de tendance ?',
        'Peu de trades gagnants, mais des gains moyens plus élevés que les pertes',
        'Un taux de réussite très élevé avec de petits gains',
        'Aucune perte possible',
        'Le suivi de tendance coupe vite les pertes et laisse courir les grands mouvements.',
        0,
      ),
      q(
        'Pourquoi le retour à la moyenne est-il dangereux en tendance forte ?',
        'Parce qu’il achète en espérant un rebond alors que le prix peut continuer à baisser',
        'Parce qu’il utilise toujours un stop',
        'Parce qu’il ne fonctionne que sur les actions',
        'Dans une tendance baissière, « bas » peut devenir encore plus bas : le range ne tient plus.',
        0,
      ),
    ],
    summary: ['Suivi de tendance et retour à la moyenne conviennent à des régimes différents.', 'La tendance récompense la patience sur les gains.', 'Le stop-loss reste obligatoire dans toutes les stratégies.'],
    keyTerms: [
      { term: 'Régime de marché', definition: 'Environnement de prix dominant : tendance haussière, baissière ou range.' },
      { term: 'Retour à la moyenne', definition: 'Stratégie qui exploite le retour du prix vers sa moyenne dans un range.' },
    ],
  }),
  createDrill('expectancy', { id: 'm27-l3', moduleId: 'review-3', title: 'Atelier de révision : espérance', seed: 2703 }),
  createDrill('avg', { id: 'm27-l4', moduleId: 'review-3', title: 'Atelier de révision : prix moyen', seed: 2704 }),
  createDrill('dca', { id: 'm27-l5', moduleId: 'review-3', title: 'Atelier de révision : investissement programmé', seed: 2705 }),
];

export const CURRICULUM_8_MODULES = modules;
export const CURRICULUM_8_LESSONS = lessons;
