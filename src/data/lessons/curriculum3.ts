import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, num, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'risk-advanced',
    order: 10,
    title: 'Risque avancé',
    shortTitle: 'Risque avancé',
    description: 'Corrélation, séries de pertes, levier et liquidation : protéger le capital durablement.',
    illustration: 'leverage',
  },
  {
    id: 'orders',
    order: 11,
    title: 'Ordres et exécution',
    shortTitle: 'Ordres',
    description: 'Limites, stop, spread, glissement et liquidité : ce qui se passe vraiment à l’exécution.',
    illustration: 'limit-order',
  },
  {
    id: 'strategies',
    order: 12,
    title: 'Stratégies de trading',
    shortTitle: 'Stratégies',
    description: 'Suivi de tendance, retour à la moyenne et construction d’un plan complet.',
    illustration: 'risk-reward',
  },
];

const lessons: Lesson[] = [
  // ── Unité 10 : Risque avancé ─────────────────────────────────────────────
  L({
    id: 'm10-l1',
    moduleId: 'risk-advanced',
    title: 'Corrélation et concentration',
    shortDescription: 'Comprendre pourquoi plusieurs positions peuvent être un seul et même risque.',
    intro:
      'Détenir cinq actions différentes ne garantit pas la diversification. Si elles appartiennent au même secteur ou réagissent aux mêmes facteurs, elles peuvent baisser ensemble : c’est la corrélation.',
    sections: [
      {
        title: 'Des positions qui bougent ensemble',
        body: [
          'La corrélation varie de −1 à +1. Proche de +1, deux actifs montent et descendent presque en même temps ; proche de 0, ils sont indépendants ; proche de −1, ils évoluent en sens inverse. Deux grandes valeurs technologiques ou le Bitcoin et l’Ethereum ont souvent une corrélation élevée.',
        ],
      },
      {
        title: 'Mesurer la concentration',
        body: [
          'La concentration se mesure par le poids d’un même risque dans le portefeuille. Si trois positions de 2 000 € partagent le même secteur dans un portefeuille de 10 000 €, l’exposition réelle à ce risque est de 60 %, pas de 20 %.',
          'Avant d’ajouter une position, demandez-vous à quel risque existant elle ressemble : secteur, devise, matière première ou tendance générale du marché.',
        ],
        bullets: ['Corrélation proche de +1 : les actifs bougent ensemble.', 'Poids d’un risque = somme des positions liées ÷ portefeuille.', 'Diversifier, c’est varier les facteurs de risque, pas seulement les tickers.'],
      },
    ],
    example: {
      title: 'Exemple : 60 % sur la technologie',
      body: [
        'Portefeuille de 10 000 € : 3 positions technologiques de 2 000 € chacune = 6 000 €, soit 60 % exposé au même secteur.',
        'Une mauvaise nouvelle réglementaire sur la tech ferait baisser les trois positions en même temps : la diversification est illusoire.',
      ],
      takeaway: 'La diversification utile répartit les risques, pas seulement les noms d’entreprises.',
    },
    exercise: num(
      'Dans un portefeuille de 10 000 €, vous détenez trois actions du même secteur pour 2 000 € chacune. Quel pourcentage du portefeuille est concentré sur ce secteur ?',
      '%',
      60,
      'Additionnez les trois positions puis divisez par le portefeuille total.',
      '3 × 2 000 = 6 000 €. 6 000 ÷ 10 000 × 100 = 60 %.',
      0.1,
    ),
    quiz: [
      q(
        'Deux actifs avec une corrélation proche de +1…',
        'ont tendance à monter et baisser en même temps',
        'évoluent toujours en sens inverse',
        'ne peuvent pas être détenus ensemble',
        'Une corrélation positive élevée signifie que les mouvements se ressemblent.',
        0,
      ),
      q(
        'Pourquoi détenir cinq actions du même secteur est-il moins diversifié que cela n’en a l’air ?',
        'Parce qu’elles réagissent aux mêmes facteurs et peuvent chuter ensemble',
        'Parce que cinq actions coûtent plus cher',
        'Parce que le même secteur a toujours la même capitalisation',
        'La diversification s’évalue par les facteurs de risque communs, pas par le nombre de lignes.',
        0,
      ),
    ],
    summary: ['La corrélation mesure à quel point deux actifs bougent ensemble.', 'La concentration se calcule par le poids du risque commun dans le portefeuille.', 'La vraie diversification répartit les facteurs de risque.'],
    keyTerms: [
      { term: 'Corrélation', definition: 'Mesure entre −1 et +1 de la façon dont deux actifs évoluent ensemble.' },
      { term: 'Concentration', definition: 'Part du portefeuille exposée à un même risque, par exemple un secteur ou une devise.' },
    ],
  }),
  L({
    id: 'm10-l2',
    moduleId: 'risk-advanced',
    title: 'Séries de pertes et risque de ruine',
    shortDescription: 'Pourquoi même une bonne stratégie subit des pertes consécutives.',
    intro:
      'Une stratégie avec 50 % de réussite peut perdre cinq fois de suite : ce n’est pas de la malchance exceptionnelle, c’est le hasard normal des séries. Ce qui menace le compte, c’est la taille des pertes pendant ces séries.',
    sections: [
      {
        title: 'Le hasard fait des séries',
        body: [
          'Avec une probabilité de perte de 50 % par opération, la probabilité d’enchaîner 5 pertes est de 0,5⁵, soit environ 3 %. Sur des centaines de trades, ces séries arrivent presque certainement.',
        ],
      },
      {
        title: 'Le risque de ruine',
        body: [
          'Le risque de ruine est la probabilité de perdre tout le capital. Il dépend du risque par opération : avec 1 % risqué, cinq pertes coûtent environ 5 % du capital ; avec 10 % risqué, elles coûtent plus de 40 %.',
          'Réduire la taille de position ne change pas la qualité de la stratégie, mais rend les séries de pertes supportables. C’est ce qui permet de rester dans le jeu assez longtemps pour que l’espérance positive se réalise.',
        ],
        bullets: ['Les séries de pertes sont statistiquement normales.', 'Le risque par opération détermine l’ampleur d’une série.', 'Rester solvable est la première priorité.'],
      },
    ],
    example: {
      title: 'Exemple : cinq pertes de suite à 1 % ou à 10 %',
      body: [
        'Capital de 10 000 €, cinq pertes consécutives. À 1 % par opération, le capital passe à environ 9 510 €. À 10 % par opération, il tombe à environ 5 905 €.',
        'La même série de pertes donne une perte de 5 % ou de 41 % : seule la taille de position a changé.',
      ],
      takeaway: 'Une bonne stratégie mal dimensionnée peut éliminer le compte avant d’avoir prouvé son efficacité.',
    },
    exercise: ex(
      'Pourquoi limiter le risque à 1-2 % par opération réduit-il le risque de ruine ?',
      'Parce qu’une série de pertes devient supportable et laisse le capital survivre assez longtemps',
      'Parce que cela garantit que chaque opération est gagnante',
      'Parce que cela supprime le hasard',
      'Avec un risque faible, même plusieurs pertes consécutives n’empêchent pas de continuer.',
      'Exact : la survie du capital est la priorité.',
    ),
    quiz: [
      q(
        'Avec 50 % de pertes attendues par trade, une série de 4 pertes consécutives…',
        'est un événement normal qui arrive statistiquement',
        'est impossible si la stratégie est bonne',
        'prouve que le marché est truqué',
        'La probabilité est de 0,5⁴ ≈ 6 %, ce qui arrive régulièrement sur de nombreux trades.',
        0,
      ),
      q(
        'Le risque de ruine augmente surtout quand…',
        'le pourcentage de capital risqué par opération augmente',
        'le nombre d’actifs suivis augmente',
        'les frais sont nuls',
        'Plus la perte par opération est grande, plus une série défavorable entame le capital.',
        0,
      ),
    ],
    summary: ['Les séries de pertes font partie du fonctionnement normal d’une stratégie.', 'Le risque par opération détermine la survie du capital.', 'Un dimensionnement prudent permet d’attendre que l’espérance se réalise.'],
    keyTerms: [
      { term: 'Série de pertes', definition: 'Plusieurs opérations perdantes consécutives, statistiquement normales même avec une bonne stratégie.' },
      { term: 'Risque de ruine', definition: 'Probabilité de perdre la totalité ou une part critique du capital.' },
    ],
  }),
  createDrill('size', { id: 'm10-l3', moduleId: 'risk-advanced', title: 'Atelier : taille de position selon le risque', seed: 1003 }),
  createDrill('drawdown', { id: 'm10-l4', moduleId: 'risk-advanced', title: 'Atelier : drawdown et récupération', seed: 1004 }),
  createDrill('expectancy', { id: 'm10-l5', moduleId: 'risk-advanced', title: 'Atelier : espérance dans une série de pertes', seed: 1005 }),

  // ── Unité 11 : Ordres et exécution ───────────────────────────────────────
  L({
    id: 'm11-l1',
    moduleId: 'orders',
    title: 'Ordres au marché, limites et stop',
    shortDescription: 'Choisir le bon type d’ordre selon l’objectif et le contrôle du prix.',
    intro:
      'Un ordre au marché privilégie la certitude d’exécution ; un ordre limite privilégie le contrôle du prix. Comprendre cette différence évite les surprise au moment de l’achat ou de la vente.',
    sections: [
      {
        title: 'Marché, limite et stop',
        body: [
          'L’ordre au marché s’exécute immédiatement au meilleur prix disponible, qui peut être un peu différent de celui affiché. L’ordre limite fixe un prix maximum à l’achat ou minimum à la vente : il n’est exécuté que si le marché l’atteint.',
          'L’ordre stop se déclenche quand le prix franchit un seuil, par exemple un stop-loss de vente sous le cours. Une fois déclenché, il devient un ordre au marché (ou un stop-limite si un prix limite est fixé).',
        ],
      },
      {
        title: 'Lequel choisir ?',
        body: [
          'Pour entrer à un niveau planifié, l’ordre limite évite de payer plus cher que prévu. Pour sortir en urgence sur une position perdante, le stop au marché augmente les chances d’être exécuté, au prix d’un prix de sortie moins certain.',
        ],
        bullets: ['Marché = exécution rapide, prix non garanti.', 'Limite = prix contrôlé, exécution non garantie.', 'Stop = déclenchement à un seuil, puis exécution au marché.'],
      },
    ],
    example: {
      title: 'Exemple : acheter à 48 €',
      body: [
        'Le titre cote 50 €. Un ordre au marché achète tout de suite vers 50 €. Un ordre limite d’achat à 48 € attend que le prix descende à 48 € : s’il ne descend jamais, aucune exécution n’a lieu.',
        'Les deux approches sont valables : elles ne répondent pas à la même priorité.',
      ],
      takeaway: 'L’ordre au marché sacrifie le prix à la certitude d’exécution ; l’ordre limite fait l’inverse.',
    },
    exercise: ex(
      'Vous voulez acheter une action à 48 € maximum alors qu’elle cote 50 €. Quel ordre passer ?',
      'Un ordre limite d’achat à 48 €',
      'Un ordre au marché',
      'Un ordre limite de vente à 48 €',
      'L’ordre limite d’achat à 48 € ne s’exécutera que si le prix descend à 48 € ou moins.',
      'Exact : l’ordre limite d’achat contrôle le prix payé.',
    ),
    quiz: [
      q(
        'Un ordre au marché…',
        's’exécute rapidement au meilleur prix disponible, sans garantie de prix exact',
        'garantit un prix précis',
        'ne peut jamais être exécuté',
        'L’exécution est prioritaire, mais le prix dépend de la liquidité disponible.',
        0,
      ),
      q(
        'Un ordre stop-loss de vente placé sous le cours actuel…',
        'se déclenche quand le prix descend jusqu’au seuil fixé',
        's’exécute immédiatement à l’achat',
        'empêche le prix de baisser',
        'Le stop se déclenche lorsque le marché atteint le niveau, puis il est exécuté.',
        0,
      ),
    ],
    summary: ['L’ordre au marché privilégie l’exécution.', 'L’ordre limite privilégie le prix.', 'Le stop-loss déclenche une sortie à un seuil défini.'],
    keyTerms: [
      { term: 'Ordre au marché', definition: 'Ordre exécuté immédiatement au meilleur prix disponible.' },
      { term: 'Ordre limite', definition: 'Ordre qui ne s’exécute qu’à un prix égal ou meilleur que le prix fixé.' },
    ],
  }),
  L({
    id: 'm11-l2',
    moduleId: 'orders',
    title: 'Spread, glissement et liquidité',
    shortDescription: 'Comprendre le coût caché d’une exécution.',
    intro:
      'Le prix que vous voyez n’est pas toujours celui que vous obtenez. Entre le prix affiché et le prix exécuté s’ajoutent le spread et le glissement, surtout sur les actifs peu liquides ou volatils.',
    sections: [
      {
        title: 'Le spread',
        body: [
          'Le spread est l’écart entre le prix d’achat le plus bas (ask) et le prix de vente le plus haut (bid). Un spread de 0,05 € sur un actif à 100 € représente 0,05 % de coût immédiat pour celui qui achète puis revend au même instant.',
        ],
      },
      {
        title: 'Le glissement et la liquidité',
        body: [
          'Le glissement (slippage) est la différence entre le prix attendu et le prix réellement exécuté. Il augmente quand l’ordre est gros par rapport au volume disponible, ou quand le marché bouge vite, comme à l’ouverture.',
          'Sur un actif peu liquide, un ordre au marché peut faire glisser le prix sur plusieurs niveaux du carnet d’ordres. L’ordre limite protège contre ce glissement, mais peut ne pas être exécuté.',
        ],
        bullets: ['Spread = écart ask − bid.', 'Glissement = écart entre prix attendu et prix exécuté.', 'Moins de liquidité = spread et glissement plus grands.'],
      },
    ],
    example: {
      title: 'Exemple : spread de 0,05 %',
      body: [
        'Un actif cote 100,00 € au bid et 100,05 € à l’ask. Acheter puis revendre immédiatement coûte 0,05 € par titre, soit 0,05 % du prix.',
        'Si l’ordre est exécuté à 100,10 € à cause d’un mouvement rapide, le glissement ajoute 0,05 € supplémentaires.',
      ],
      takeaway: 'Spread et glissement sont des coûts réels, surtout sur les ordres fréquents et les actifs peu liquides.',
    },
    exercise: num(
      'Un actif cote 100,00 € au bid et 100,05 € à l’ask. Quel est le spread en pourcentage du prix moyen (arrondi au centième) ?',
      '%',
      0.05,
      'Spread = ask − bid = 0,05 €. Divisez par 100 € puis multipliez par 100.',
      '0,05 ÷ 100 × 100 = 0,05 %.',
      0.01,
    ),
    quiz: [
      q(
        'Le spread correspond à…',
        'l’écart entre le prix d’achat le plus bas et le prix de vente le plus haut',
        'la différence entre le cours d’hier et d’aujourd’hui',
        'la commission fixe du courtier',
        'Le spread est la fourchette entre l’ask et le bid.',
        0,
      ),
      q(
        'Le glissement d’exécution augmente surtout…',
        'quand le marché est volatil ou que l’ordre dépasse la liquidité disponible',
        'quand on utilise un ordre limite',
        'quand le volume est très élevé',
        'Le manque de liquidité et la vitesse du marché font exécuter à un prix différent de celui attendu.',
        0,
      ),
    ],
    summary: ['Le spread est un coût immédiat entre achat et vente.', 'Le glissement dépend de la volatilité et de la liquidité.', 'L’ordre limite protège le prix mais pas la certitude d’exécution.'],
    keyTerms: [
      { term: 'Spread', definition: 'Écart entre le meilleur prix d’achat (ask) et le meilleur prix de vente (bid).' },
      { term: 'Glissement (slippage)', definition: 'Différence entre le prix attendu et le prix réellement obtenu lors de l’exécution.' },
    ],
  }),
  createDrill('fees', { id: 'm11-l3', moduleId: 'orders', title: 'Atelier : frais d’exécution aller-retour', seed: 1103 }),
  createDrill('pnl', { id: 'm11-l4', moduleId: 'orders', title: 'Atelier : résultat net après exécution', seed: 1104 }),
  createDrill('size', { id: 'm11-l5', moduleId: 'orders', title: 'Atelier : taille de position et niveau de stop', seed: 1105 }),

  // ── Unité 12 : Stratégies de trading ─────────────────────────────────────
  L({
    id: 'm12-l1',
    moduleId: 'strategies',
    title: 'Suivi de tendance : laisser courir les gains',
    shortDescription: 'Principe, force et faiblesse d’une stratégie qui suit la direction du marché.',
    intro:
      'Le suivi de tendance cherche à capter de grands mouvements en achetant quand la tendance est haussière et en restant à l’écart le reste du temps. Le taux de réussite est souvent faible, mais les gains moyens peuvent être élevés.',
    sections: [
      {
        title: 'Comment fonctionne le suivi de tendance',
        body: [
          'Les règles sont simples : entrer quand le prix dépasse une moyenne mobile ou un plus haut récent, sortir quand il repasse sous un seuil, et dimensionner chaque position pour que les nombreuses petites pertes restent supportables.',
          'La stratégie gagne peu souvent mais gagne gros quand une tendance durable s’installe. Son ennemie est le marché latéral, où les faux départs s’enchaînent et grignotent le capital.',
        ],
      },
      {
        title: 'Ce qu’il faut accepter',
        body: [
          'Il faut accepter de rendre une partie du gain avant de sortir et de subir des séries de pertes. La discipline prime sur l’intuition : sortir trop tôt coupe les rares mouvements qui font la performance.',
        ],
        bullets: ['Objectif : capter les grands mouvements.', 'Beaucoup de petites pertes, quelques gros gains.', 'Le marché latéral est la période difficile.'],
      },
    ],
    example: {
      title: 'Exemple : 40 % de réussite mais rentable',
      body: [
        'Sur 10 opérations, 4 gains moyens de 300 € et 6 pertes moyennes de 100 € donnent : 4 × 300 − 6 × 100 = +600 € avant frais.',
        'Le faible taux de réussite n’empêche pas la rentabilité car le gain moyen est trois fois la perte moyenne.',
      ],
      takeaway: 'En suivi de tendance, le ratio gain/perte compte plus que le taux de réussite.',
    },
    exercise: ex(
      'Quelle est la principale faiblesse d’une stratégie de suivi de tendance ?',
      'Les nombreuses petites pertes en marché latéral et la difficulté à accepter les séries perdantes',
      'Elle ne peut jamais gagner sur une tendance',
      'Elle interdit l’utilisation d’un stop-loss',
      'Sans tendance claire, les signaux se multiplient et les pertes s’accumulent : la discipline est mise à l’épreuve.',
      'Exact : le marché latéral est le pire environnement pour cette approche.',
    ),
    quiz: [
      q(
        'Une stratégie de suivi de tendance se caractérise souvent par…',
        'un taux de réussite faible et des gains moyens élevés',
        'un taux de réussite de 100 %',
        'un nombre illimité de positions sans stop',
        'Elle coupe vite les pertes et laisse courir les gains, d’où peu de gains mais importants.',
        0,
      ),
      q(
        'Que faire face à une série de pertes en suivi de tendance ?',
        'Vérifier que le plan est respecté et que la taille de position reste supportable, sans changer les règles à chaud',
        'Doubler la taille pour se refaire',
        'Supprimer les stops',
        'Les séries de pertes sont prévues ; modifier les règles sous l’émotion détruit l’espérance de la stratégie.',
        0,
      ),
    ],
    summary: ['Le suivi de tendance vise de grands mouvements avec peu de réussites.', 'Les gains moyens doivent compenser les nombreuses petites pertes.', 'La discipline et la taille de position sont décisives.'],
    keyTerms: [
      { term: 'Suivi de tendance', definition: 'Stratégie qui suit la direction dominante du marché en coupant vite les pertes.' },
      { term: 'Taux de réussite', definition: 'Proportion d’opérations gagnantes ; il ne suffit pas à juger une stratégie sans le gain moyen.' },
    ],
  }),
  L({
    id: 'm12-l2',
    moduleId: 'strategies',
    title: 'Retour à la moyenne et marchés en range',
    shortDescription: 'Comprendre les stratégies qui achètent bas et vendent haut dans une fourchette.',
    intro:
      'Dans un marché sans tendance, le prix oscille entre un support et une résistance. Les stratégies de retour à la moyenne achètent près du support et vendent près de la résistance, en pariant que le prix reviendra vers sa moyenne.',
    sections: [
      {
        title: 'Le principe',
        body: [
          'On identifie une zone basse et une zone haute répétées, on achète dans la zone basse avec un stop sous le support et on vise la zone haute. Le gain moyen est souvent modeste, mais le taux de réussite peut être élevé tant que le range tient.',
        ],
      },
      {
        title: 'Le danger : la sortie de range',
        body: [
          'Quand le prix casse le support, la stratégie qui achetait bas se retrouve du mauvais côté d’une nouvelle tendance baissière. Le stop-loss est vital : sans lui, une seule sortie de range peut effacer des dizaines de petits gains.',
          'Ces stratégies conviennent aux marchés latéraux et à faible volatilité ; elles souffrent dans les tendances fortes, contrairement au suivi de tendance.',
        ],
        bullets: ['Achat près du support, vente près de la résistance.', 'Taux de réussite élevé mais gains unitaires modestes.', 'La sortie de range impose un stop strict.'],
      },
    ],
    example: {
      title: 'Exemple : range 80 € – 90 €',
      body: [
        'Vous achetez à 81 € avec un stop à 78 € et un objectif à 89 € : risque de 3 € pour un gain de 8 €.',
        'Si le cours casse 78 €, vous perdez 3 € par action. Si le range continue, vous gagnez 8 € par action.',
      ],
      takeaway: 'En retour à la moyenne, le stop sous le support est ce qui empêche un range cassé de devenir une grosse perte.',
    },
    exercise: ex(
      'Un range 80–90 € est cassé à la baisse. Que se passe-t-il pour une stratégie d’achat près du support sans stop ?',
      'Elle subit une perte potentiellement très lourde car le prix peut prolonger sa baisse hors du range',
      'Elle gagne automatiquement',
      'Rien, le prix revient toujours dans le range',
      'La sortie de range transforme la stratégie en position perdante face à une nouvelle tendance.',
      'Exact : sans stop, la sortie de range est le scénario le plus dangereux.',
    ),
    quiz: [
      q(
        'Une stratégie de retour à la moyenne fonctionne surtout…',
        'quand le marché évolue dans une fourchette sans tendance nette',
        'quand le marché monte fortement en ligne droite',
        'quand l’actif est retiré de la cote',
        'Elle parie sur le retour du prix vers sa moyenne à l’intérieur d’un range.',
        0,
      ),
      q(
        'Pourquoi le stop-loss est-il indispensable dans un range ?',
        'Parce qu’une cassure du support peut marquer le début d’une baisse durable',
        'Parce qu’il augmente les gains',
        'Parce qu’il empêche d’acheter',
        'Le stop limite la perte quand le range cesse d’exister.',
        0,
      ),
    ],
    summary: ['Le retour à la moyenne exploite les oscillations d’un range.', 'Le taux de réussite peut être élevé avec de petits gains.', 'Une cassure du range sans stop peut effacer beaucoup de gains.'],
    keyTerms: [
      { term: 'Range', definition: 'Zone dans laquelle le prix oscille entre un support et une résistance sans tendance nette.' },
      { term: 'Retour à la moyenne', definition: 'Stratégie qui parie sur un retour du prix vers sa moyenne après un écart.' },
    ],
  }),
  createDrill('expectancy', { id: 'm12-l3', moduleId: 'strategies', title: 'Atelier : espérance d’une stratégie de tendance', seed: 1203 }),
  createDrill('rr', { id: 'm12-l4', moduleId: 'strategies', title: 'Atelier : plan de trade et ratio risque/rendement', seed: 1204 }),
  createDrill('avg', { id: 'm12-l5', moduleId: 'strategies', title: 'Atelier : renforcer ou non une position', seed: 1205 }),
];

export const CURRICULUM_3_MODULES = modules;
export const CURRICULUM_3_LESSONS = lessons;
