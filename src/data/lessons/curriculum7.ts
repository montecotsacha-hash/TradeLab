import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'case-studies',
    order: 22,
    title: 'Études de cas',
    shortTitle: 'Cas pratiques',
    description: 'Bulles spéculatives et faillites de plateformes : tirer les leçons des épisodes réels.',
    illustration: 'scenario',
  },
  {
    id: 'math-trading',
    order: 23,
    title: 'Mathématiques du trading',
    shortTitle: 'Maths',
    description: 'Pourcentages, rendements composés et probabilités : les pièges de l’intuition.',
    illustration: 'position-size',
  },
  {
    id: 'regulation-ethics',
    order: 24,
    title: 'Réglementation et éthique',
    shortTitle: 'Régulation',
    description: 'Abus de marché, manipulation et conflits d’intérêts : les règles du jeu.',
    illustration: 'thinking',
  },
];

const lessons: Lesson[] = [
  // ── Unité 22 : Études de cas ─────────────────────────────────────────────
  L({
    id: 'm22-l1',
    moduleId: 'case-studies',
    title: 'Étude de cas : anatomie d’une bulle spéculative',
    shortDescription: 'Reconnaître les phases d’une hausse déconnectée des fondamentaux.',
    intro:
      'Une bulle apparaît quand le prix d’un actif s’éloigne durablement de sa valeur fondamentale, porté par l’espoir de revendre plus cher. Les mêmes phases reviennent à chaque époque : engouement, euphorie, puis retour brutal.',
    sections: [
      {
        title: 'Les phases d’une bulle',
        body: [
          'Au début, une histoire séduisante attire les premiers investisseurs. Les prix montent, les médias en parlent, puis le grand public entre pour ne pas rater la hausse. On invoque alors que « les règles ont changé » pour justifier des valorisations sans rapport avec les revenus.',
          'Quand les nouveaux entrants manquent, les prix stagnent puis chutent. Les acheteurs les plus tardifs vendent en panique, ce qui accélère la baisse.',
        ],
      },
      {
        title: 'Se protéger sans prétendre prévoir le sommet',
        body: [
          'Il est impossible de connaître à l’avance le jour exact du retournement. On peut en revanche refuser d’acheter uniquement parce que le prix monte, dimensionner ses positions pour survivre à une baisse de 50 à 80 % et éviter l’effet de levier.',
        ],
        bullets: ['Prix déconnecté des revenus ou de l’usage réel.', 'Discours du type « cette fois c’est différent ».', 'Ne jamais investir ce qu’on ne peut pas perdre.'],
      },
    ],
    example: {
      title: 'Exemple : de 10 € à 100 € puis retour à 20 €',
      body: [
        'Un actif passe de 10 € à 100 € en quelques mois parce que tout le monde en parle. Un acheteur entre à 90 € avec 1 000 € d’économie.',
        'Quand le prix revient à 20 €, sa position ne vaut plus que 222 € : la perte est de 78 %, et il faut une hausse de +350 % pour seulement revenir au point d’entrée.',
      ],
      takeaway: 'Dans une bulle, le plus grand risque est d’acheter tard avec de l’argent dont on a besoin.',
    },
    exercise: ex(
      'Quel signe suggère qu’un prix relève probablement d’une bulle spéculative ?',
      'Le prix monte très vite sans que les revenus ou l’usage réel ne suivent, et tout le monde en parle comme d’une certitude',
      'L’actif verse un revenu régulier et prévisible',
      'Le volume est faible et le prix stable',
      'Une hausse déconnectée des fondamentaux et l’euphore générale sont des marqueurs classiques de bulle.',
      'Exact : prix déconnecté des fondamentaux + euphorie = risque de bulle.',
    ),
    quiz: [
      q(
        'Pourquoi une bulle finit-elle par éclater ?',
        'Parce que les acheteurs finissent par manquer et que les prix ne sont plus justifiés par les revenus réels',
        'Parce que les régulateurs fixent un prix maximum',
        'Parce que les actifs n’ont plus aucune valeur',
        'La hausse tient tant qu’il y a de nouveaux acheteurs ; quand ils manquent, la correction est brutale.',
        0,
      ),
      q(
        'Quelle affirmation est typique de l’euphorie d’une bulle ?',
        '« Cette fois, les règles ont changé : le prix va continuer à monter indéfiniment »',
        '« Le prix peut baisser, je limite ma position »',
        '« Je n’investis que ce que je peux perdre »',
        'L’euphorie pousse à croire que les valorisations traditionnelles ne s’appliquent plus.',
        0,
      ),
    ],
    summary: ['Une bulle est une hausse déconnectée des fondamentaux.', 'L’euphorie et le discours « cette fois c’est différent » sont des signaux d’alerte.', 'On se protège par la taille de position, pas en prédisant le sommet.'],
    keyTerms: [
      { term: 'Bulle spéculative', definition: 'Hausse excessive et durable d’un prix, alimentée par l’anticipation de reventes à un prix supérieur.' },
      { term: 'Euphorie', definition: 'Phase où l’optimisme général pousse à acheter sans regarder la valeur réelle.' },
    ],
  }),
  L({
    id: 'm22-l2',
    moduleId: 'case-studies',
    title: 'Étude de cas : faillite d’une plateforme crypto',
    shortDescription: 'Le risque de contrepartie quand vos actifs sont détenus par un tiers.',
    intro:
      'Plusieurs plateformes d’actifs numériques ont gelé les retraits puis fait faillite. Le point commun : les clients croyaient détenir des actifs, alors qu’ils avaient une simple créance sur une entreprise qui prêtait et risquait leur argent.',
    sections: [
      {
        title: 'Comment la faillite devient possible',
        body: [
          'Une plateforme peut utiliser les dépôts de ses clients pour prêter à des fonds à effet de levier, faire des placements risqués ou combler des pertes. Tant que les retraits sont normaux, personne ne s’en aperçoit. Au premier doute, tout le monde demande à retirer en même temps : la plateforme manque de liquidités.',
          'L’absence d’états financiers clairs, un jeton maison utilisé comme garantie ou des rendements anormalement élevés sur les dépôts sont des signaux de danger.',
        ],
      },
      {
        title: 'Limiter le risque de contrepartie',
        body: [
          'Ne laissez sur une plateforme que les montants nécessaires pour trader à court terme. Conservez le reste sur des solutions dont vous contrôlez les clés, diversifiez les intermédiaires et vérifiez la transparence sur les réserves.',
        ],
        bullets: ['Dépôt sur une plateforme = créance sur l’entreprise.', 'Risque de contrepartie : la plateforme peut prêter ou perdre vos actifs.', 'Retirer régulièrement vers un portefeuille personnel.'],
      },
    ],
    example: {
      title: 'Exemple : retraits suspendus',
      body: [
        'Une plateforme annonce « maintenance » et bloque les retraits. Trois semaines plus tard, elle se place en procédure collective. Les clients ne sont remboursés que partiellement, après des années.',
        'Ceux qui gardaient leurs actifs à long terme sur leur propre wallet n’ont pas subi cette perte.',
      ],
      takeaway: 'La promesse d’un rendement ou la simplicité d’une plateforme ne remplace jamais le contrôle de ses actifs.',
    },
    exercise: ex(
      'Pourquoi laisser tous ses actifs crypto sur une seule plateforme d’échange est-il risqué ?',
      'Parce que la faillite ou le gel des retraits de la plateforme peut rendre les actifs indisponibles',
      'Parce que les cryptomonnaies ne peuvent pas être retirées',
      'Parce que la plateforme garantit toujours les dépôts',
      'Les actifs détenus par un tiers dépendent de sa solvabilité : c’est le risque de contrepartie.',
      'Exact : le risque de contrepartie peut coûter la totalité des actifs déposés.',
    ),
    quiz: [
      q(
        'Le risque de contrepartie désigne…',
        'le risque que le tiers qui détient vos actifs fasse défaut ou bloque les retraits',
        'le risque qu’un actif monte trop vite',
        'le risque que le marché soit fermé le week-end',
        'Vous dépendez de la solvabilité et de l’honnêteté de la plateforme qui détient vos actifs.',
        0,
      ),
      q(
        'Quel comportement réduit ce risque ?',
        'Retirer régulièrement ses actifs vers un portefeuille dont on contrôle les clés',
        'Laisser tous ses actifs sur une seule plateforme offrant le plus haut rendement',
        'Emprunter pour déposer davantage',
        'Le contrôle direct des clés et la diversification des intermédiaires réduisent l’exposition au risque de contrepartie.',
        0,
      ),
    ],
    summary: ['Une plateforme qui détient vos actifs peut les prêter ou faire faillite.', 'Le risque de contrepartie est réel même chez un acteur réputé.', 'Contrôler ses clés et diversifier ses intermédiaires limite ce risque.'],
    keyTerms: [
      { term: 'Risque de contrepartie', definition: 'Risque qu’un tiers détenteur de vos actifs ne puisse pas honorer ses obligations.' },
      { term: 'Gel des retraits', definition: 'Situation où une plateforme empêche ses clients de retirer leurs actifs.' },
    ],
  }),
  createDrill('drawdown', { id: 'm22-l3', moduleId: 'case-studies', title: 'Atelier : mesurer la chute d’un actif en bulle', seed: 2203 }),
  createDrill('rr', { id: 'm22-l4', moduleId: 'case-studies', title: 'Atelier : plan de sortie face à une euphorie', seed: 2204 }),
  createDrill('expectancy', { id: 'm22-l5', moduleId: 'case-studies', title: 'Atelier : espérance dans un marché irrationnel', seed: 2205 }),

  // ── Unité 23 : Mathématiques du trading ──────────────────────────────────
  L({
    id: 'm23-l1',
    moduleId: 'math-trading',
    title: 'Pourcentages : gains et pertes ne s’additionnent pas',
    shortDescription: 'Pourquoi +50 % puis −50 % ne donne pas 0 %.',
    intro:
      'Les pourcentages ne s’additionnent pas comme des euros. Une hausse de 50 % suivie d’une baisse de 50 % ne revient pas au point de départ : elle laisse une perte de 25 %. Cette asymétrie est au cœur de la gestion du risque.',
    sections: [
      {
        title: 'L’effet de base',
        body: [
          'Un capital de 1 000 € qui gagne 50 % vaut 1 500 €. S’il perd ensuite 50 %, il perd 750 € et tombe à 750 €, soit −25 % par rapport à 1 000 €. La seconde baisse s’applique à un montant plus élevé.',
          'Pour revenir à 1 000 € depuis 750 €, il faut une hausse de 33,3 % : les gains et les pertes en pourcentage ne sont pas symétriques.',
        ],
      },
      {
        title: 'Moyenne géométrique',
        body: [
          'Sur plusieurs périodes, le rendement composé se calcule en multipliant les facteurs (1 + r₁) × (1 + r₂) × … et non en faisant la moyenne arithmétique. C’est pour cela que la volatilité réduit le rendement composé à rendement moyen égal.',
        ],
        bullets: ['+50 % puis −50 % = −25 %.', 'Pour récupérer une baisse, il faut une hausse plus forte.', 'Le rendement composé multiplie les facteurs.'],
      },
    ],
    example: {
      title: 'Exemple : deux années opposées',
      body: [
        'Année 1 : +20 %, le capital passe de 10 000 € à 12 000 €. Année 2 : −20 %, il passe à 9 600 €.',
        'La « moyenne » des deux rendements est 0 %, mais le résultat réel est −4 % : la baisse de 20 % s’est appliquée à 12 000 €.',
      ],
      takeaway: 'Le rendement réel est composé : une perte pèse plus lourd qu’un gain de même pourcentage.',
    },
    exercise: ex(
      'Un portefeuille gagne 50 % puis perd 50 %. Quel est le résultat global ?',
      '−25 %',
      '0 %',
      '−50 %',
      '1 000 € → 1 500 € → 750 €, soit une perte de 25 % par rapport au départ.',
      'Exact : la baisse s’applique à un capital plus élevé.',
    ),
    quiz: [
      q(
        'Un placement perd 20 % une année et gagne 20 % l’année suivante. Le résultat sur deux ans est…',
        'négatif (−4 %), car la baisse et la hausse ne s’appliquent pas au même capital',
        'exactement nul',
        'positif (+4 %)',
        '100 € → 80 € → 96 € : le résultat composé est de −4 %.',
        0,
      ),
      q(
        'Pourquoi la volatilité réduit-elle le rendement composé ?',
        'Parce qu’une baisse oblige à une hausse proportionnellement plus forte pour revenir au niveau initial',
        'Parce que les frais augmentent avec la volatilité',
        'Parce que les gains sont interdits en période volatil',
        'L’asymétrie des pourcentages fait que des variations opposées laissent une perte.',
        0,
      ),
    ],
    summary: ['Les pourcentages ne s’additionnent pas : ils se multiplient.', '+50 % puis −50 % donne −25 %.', 'Limiter les baisses protège le rendement composé.'],
    keyTerms: [
      { term: 'Rendement composé', definition: 'Rendement obtenu en multipliant les facteurs de croissance successifs.' },
      { term: 'Moyenne géométrique', definition: 'Moyenne adaptée aux rendements composés, toujours inférieure ou égale à la moyenne arithmétique.' },
    ],
  }),
  L({
    id: 'm23-l2',
    moduleId: 'math-trading',
    title: 'Probabilités : chaque trade reste indépendant',
    shortDescription: 'Pourquoi « après trois pertes, il doit forcément gagner » est faux.',
    intro:
      'Le cerveau voit des régularités partout, même dans le hasard. C’est le sophisme du joueur : croire qu’après trois pertes, une victoire est « due ». En réalité, chaque opération reste soumise aux mêmes probabilités, quel que soit le résultat précédent.',
    sections: [
      {
        title: 'L’indépendance des tirages',
        body: [
          'Si une stratégie a 50 % de chances de gagner à chaque trade, elle a toujours 50 % au trade suivant, même après cinq pertes. La probabilité d’enchaîner cinq pertes est faible (environ 3 %), mais une fois les cinq pertes arrivées, la sixième n’est pas plus probable.',
        ],
      },
      {
        title: 'Conséquence pratique',
        body: [
          'Il ne faut pas augmenter la taille après une perte pour « rattraper » : c’est la martingale, qui double la mise et mène presque toujours à la ruine. La taille doit dépendre uniquement du capital et du risque planifié, pas de l’historique récent.',
        ],
        bullets: ['Chaque trade garde la même probabilité.', 'La martingale (doubler après une perte) est dangereuse.', 'La taille dépend du plan, pas du résultat précédent.'],
      },
    ],
    example: {
      title: 'Exemple : la martingale sur 5 pertes',
      body: [
        'Vous misez 10 €, puis 20 €, 40 €, 80 € et 160 € après chaque perte. Après cinq pertes, vous avez risqué 310 € pour espérer gagner 10 € au trade suivant.',
        'Une sixième perte coûterait 320 € de plus : le risque devient disproportionné par rapport au gain visé.',
      ],
      takeaway: 'Le hasard n’a pas de mémoire : miser plus après une perte augmente le risque sans augmenter les chances.',
    },
    exercise: ex(
      'Après 4 pertes de suite sur une stratégie à 50 % de réussite, quelle est la probabilité de gagner au trade suivant ?',
      'Environ 50 %, identique à chaque trade',
      '100 %, car une victoire est due',
      '10 %, car la malchance continue',
      'Les résultats passés n’influencent pas un tirage indépendant : la probabilité reste de 50 %.',
      'Exact : le hasard n’a pas de mémoire.',
    ),
    quiz: [
      q(
        'Le sophisme du joueur consiste à croire que…',
        'un résultat est « dû » après une série défavorable',
        'les probabilités n’existent pas',
        'les trades sont toujours gagnants',
        'Le hasard n’a pas de mémoire : la probabilité reste la même après une série.',
        0,
      ),
      q(
        'Pourquoi la martingale (doubler la mise après chaque perte) est-elle dangereuse ?',
        'Parce qu’elle augmente fortement le risque sans améliorer la probabilité de gain',
        'Parce qu’elle réduit les frais',
        'Parce qu’elle garantit un gain à long terme',
        'Le montant exposé croît exponentiellement pour un gain limité : une série de pertes suffit à ruiner le compte.',
        0,
      ),
    ],
    summary: ['Chaque trade indépendant conserve la même probabilité.', 'Le hasard n’a pas de mémoire.', 'La martingale augmente le risque sans augmenter la probabilité de gagner.'],
    keyTerms: [
      { term: 'Sophisme du joueur', definition: 'Croyance erronée qu’un événement aléatoire est plus probable après une série contraire.' },
      { term: 'Martingale', definition: 'Stratégie qui double la mise après chaque perte, très risquée et non rentable sur le long terme.' },
    ],
  }),
  createDrill('drawdown', { id: 'm23-l3', moduleId: 'math-trading', title: 'Atelier : pourcentages et récupération', seed: 2303 }),
  createDrill('compound', { id: 'm23-l4', moduleId: 'math-trading', title: 'Atelier : rendement composé', seed: 2304 }),
  createDrill('size', { id: 'm23-l5', moduleId: 'math-trading', title: 'Atelier : dimensionner sans martingale', seed: 2305 }),

  // ── Unité 24 : Réglementation et éthique ─────────────────────────────────
  L({
    id: 'm24-l1',
    moduleId: 'regulation-ethics',
    title: 'Abus de marché : délit d’initié et manipulation',
    shortDescription: 'Les pratiques interdites qui faussent l’intégrité des marchés.',
    intro:
      'Les marchés reposent sur la confiance : chacun doit avoir accès aux mêmes informations au même moment. Le délit d’initié et la manipulation de cours violent cette égalité et sont sévèrement sanctionnés.',
    sections: [
      {
        title: 'Le délit d’initié',
        body: [
          'Utiliser une information privilégiée (non publique et susceptible de faire varier un cours), par exemple avant l’annonce d’un rachat ou de résultats, pour acheter ou vendre est interdit. Cela s’applique aussi à la personne qui reçoit le tuyau et à celle qui le transmet.',
        ],
      },
      {
        title: 'La manipulation de cours',
        body: [
          'La manipulation consiste à diffuser de fausses informations, à passer de gros ordres sans intention réelle de les exécuter pour tromper le marché, ou à organiser un « pump and dump » : faire monter un actif par des rumeurs puis vendre en masse sur les acheteurs trompés.',
          'Sur les réseaux sociaux, ces pratiques prennent la forme de groupes qui coordonnent l’achat d’un actif peu liquide avant que les organisateurs ne revendent.',
        ],
        bullets: ['Information privilégiée = interdiction de trader ou de la transmettre.', 'Pump and dump = manipulation organisée.', 'Les sanctions peuvent être lourdes, y compris pénales.'],
      },
    ],
    example: {
      title: 'Exemple : un « groupe de signaux » organise un pump',
      body: [
        'Un groupe recommande à ses abonnés d’acheter un petit actif à une heure précise. Les initiés, eux, achètent avant et revendent pendant que les abonnés font monter le prix.',
        'Les derniers entrants subissent la chute. Les organisateurs s’exposent à des poursuites pour manipulation de cours.',
      ],
      takeaway: 'Un conseil coordonné pour pousser un actif peu liquide profite souvent d’abord à celui qui l’organise.',
    },
    exercise: ex(
      'Vous apprenez avant sa publication qu’une entreprise va être rachetée à prix élevé. Que dit la réglementation ?',
      'Il est interdit d’acheter des actions avant l’annonce : c’est un délit d’initié',
      'Il est recommandé d’acheter vite',
      'C’est autorisé si on n’en parle à personne',
      'L’information non publique et sensible ne peut pas être utilisée pour trader.',
      'Exact : l’information privilégiée ne peut jamais servir à trader.',
    ),
    quiz: [
      q(
        'Le délit d’initié consiste à…',
        'trader en utilisant une information non publique susceptible de faire varier un cours',
        'publier une analyse sur une entreprise cotée',
        'placer un ordre limite au marché',
        'L’information privilégiée confère un avantage illégal sur les autres investisseurs.',
        0,
      ),
      q(
        'Le « pump and dump » est…',
        'une manipulation consistant à faire monter un actif par la rumeur puis à vendre sur les acheteurs trompés',
        'une méthode d’analyse fondamentale',
        'un ordre au marché réglementé',
        'Les organisateurs font monter le prix artificiellement avant de se retirer.',
        0,
      ),
    ],
    summary: ['Le délit d’initié interdit l’usage d’informations privilégiées.', 'La manipulation de cours fausse le jeu normal du marché.', 'Pump and dump et groupes coordonnés sont des pratiques frauduleuses.'],
    keyTerms: [
      { term: 'Délit d’initié', definition: 'Utilisation abusive d’une information privilégiée pour réaliser une opération boursière.' },
      { term: 'Pump and dump', definition: 'Manipulation consistant à faire monter artificiellement un cours puis à revendre massivement.' },
    ],
  }),
  L({
    id: 'm24-l2',
    moduleId: 'regulation-ethics',
    title: 'Influenceurs, conseils et conflits d’intérêts',
    shortDescription: 'Déceler les intérêts cachés derrière un conseil en ligne.',
    intro:
      'Un conseil n’est jamais neutre s’il est rémunéré. Un influenceur, un vendeur de formations ou une plateforme peut gagner de l’argent quand vous achetez, même si son conseil vous fait perdre. Repérer les conflits d’intérêts est une compétence de survie.',
    sections: [
      {
        title: 'Suivre l’argent',
        body: [
          'Demandez-vous comment la personne qui parle est rémunérée : frais de courtage sur vos transactions, commissions sur les produits vendus, placement de jetons détenus, publicité, formation payante ou parrainage. Un vendeur de formations a intérêt à ce que vous croyiez que le trading est facile.',
        ],
      },
      {
        title: 'Esprit critique et vérification',
        body: [
          'Les captures d’écran de gains exceptionnels ne prouvent rien : elles peuvent être sélectionnées, retouchées ou cachées derrière des comptes de démonstration. Méfiez-vous des promesses de voitures de luxe, de rendements réguliers et des « signaux » réservés à une communauté payante.',
          'En France, l’AMF tient un registre des acteurs autorisés et publie des listes noires. Vérifiez qu’un conseiller ou une plateforme y figure avant de confier de l’argent.',
        ],
        bullets: ['Un conseil rémunéré cache un conflit d’intérêts.', 'Les captures de gains ne sont pas une preuve.', 'Vérifiez l’enregistrement auprès de l’AMF ou de l’autorité locale.'],
      },
    ],
    example: {
      title: 'Exemple : un influenceur payé pour promouvoir un jeton',
      body: [
        'Un compte affirme que le jeton X « va faire ×100 » et partage son lien de parrainage. Il détient déjà le jeton et touche une commission sur chaque abonné inscrit.',
        'Quand ses abonnés achètent, il revend progressivement sur leur demande. Le conflit d’intérêts n’était pas clairement annoncé.',
      ],
      takeaway: 'Cherchez toujours comment la personne qui vous conseille est payée avant de la suivre.',
    },
    exercise: ex(
      'Un influenceur recommande fortement un actif tout en partageant son lien de parrainage. Que devez-vous vérifier en priorité ?',
      'Son conflit d’intérêts : sa rémunération et sa position sur l’actif',
      'Le nombre de likes sur sa dernière vidéo',
      'La couleur de son graphique',
      'Le lien de parrainage montre qu’il est rémunéré si vous ouvrez un compte : son conseil n’est pas neutre.',
      'Exact : identifiez d’abord comment il est rémunéré.',
    ),
    quiz: [
      q(
        'Un conflit d’intérêts apparaît quand…',
        'la personne qui conseille a un intérêt financier dans la décision que vous allez prendre',
        'un analyste publie ses règles de méthode',
        'un investisseur diversifie son portefeuille',
        'Le conseil est biaisé par le gain personnel de celui qui le donne.',
        0,
      ),
      q(
        'Que faire avant de suivre un conseiller ou une plateforme ?',
        'Vérifier son enregistrement auprès de l’autorité des marchés et comprendre sa rémunération',
        'Lui faire confiance s’il affiche une photo de voiture',
        'Lui envoyer son mot de passe pour vérifier le compte',
        'La vérification de l’enregistrement et de la rémunération est un réflexe de base.',
        0,
      ),
    ],
    summary: ['Tout conseil rémunéré présente un conflit d’intérêts.', 'Les captures de gains ne prouvent aucune compétence.', 'Vérifiez l’enregistrement des intermédiaires auprès de l’AMF.'],
    keyTerms: [
      { term: 'Conflit d’intérêts', definition: 'Situation où l’intérêt personnel de celui qui conseille diverge de l’intérêt de son audience.' },
      { term: 'AMF', definition: 'Autorité des marchés financiers : régulateur français qui enregistre et contrôle les acteurs du marché.' },
    ],
  }),
  createDrill('expectancy', { id: 'm24-l3', moduleId: 'regulation-ethics', title: 'Atelier : espérance d’une promesse de « signaux »', seed: 2403 }),
  createDrill('fees', { id: 'm24-l4', moduleId: 'regulation-ethics', title: 'Atelier : coûts des conseils rémunérés', seed: 2404 }),
  createDrill('drawdown', { id: 'm24-l5', moduleId: 'regulation-ethics', title: 'Atelier : perte maximale d’un compte manipulé', seed: 2405 }),
];

export const CURRICULUM_7_MODULES = modules;
export const CURRICULUM_7_LESSONS = lessons;
