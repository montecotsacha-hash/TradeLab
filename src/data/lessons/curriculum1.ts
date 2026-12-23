import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'psychology',
    order: 6,
    title: 'Psychologie du trader',
    shortTitle: 'Psychologie',
    description: 'FOMO, plan écrit, trades de vengeance : comprendre ses émotions pour mieux décider.',
    illustration: 'thinking',
  },
  {
    id: 'fundamental',
    order: 7,
    title: 'Analyse fondamentale',
    shortTitle: 'Fondamental',
    description: 'Comptes, marges, dette et valorisation : regarder l’entreprise derrière le cours.',
    illustration: 'scenario',
  },
];

const lessons: Lesson[] = [
  // ── Unité 6 : Psychologie ────────────────────────────────────────────────
  L({
    id: 'm6-l1',
    moduleId: 'psychology',
    title: 'Le FOMO : peur de manquer une opportunité',
    shortDescription: 'Reconnaître l’envie d’acheter trop vite et la canaliser.',
    intro:
      'Le FOMO (fear of missing out) est la peur de rater une hausse spectaculaire. Il pousse à acheter au moment où le prix a déjà beaucoup monté, souvent sans plan ni niveau de sortie.',
    sections: [
      {
        title: 'Comment le FOMO pousse à mal entrer',
        body: [
          'Quand un actif enchaîne les hausses et que tout le monde en parle, le cerveau assimile l’achat à une occasion unique. On entre alors sans savoir où placer un stop-loss ni combien on est prêt à perdre.',
          'Le prix monte parce que les derniers acheteurs sont pressés : celui qui cède au FOMO achète souvent au moment où les premiers acheteurs commencent à prendre leurs bénéfices.',
        ],
      },
      {
        title: 'Reprendre le contrôle',
        body: [
          'La parade consiste à vérifier trois éléments avant chaque achat : le plan est-il écrit, le niveau d’entrée est-il défini, et le risque respecte-t-il la limite fixée ? Sans réponse claire, on s’abstient.',
          'Accepter de rater une hausse fait partie du métier : il y aura d’autres occasions. Perdre du capital sur une entrée impulsive coûte beaucoup plus cher que de ne pas participer à un mouvement.',
        ],
        bullets: ['Le FOMO vise l’achat tardif après une forte hausse.', 'Pas de plan clair = pas d’opération.', 'Rater une opportunité ne coûte rien ; une mauvaise entrée coûte du capital.'],
      },
    ],
    example: {
      title: 'Exemple : entrer après une hausse de 40 %',
      body: [
        'Un actif passe de 100 € à 140 € en quelques jours. Sous l’effet du FOMO, vous achetez à 140 € sans stop. Le lendemain, le prix revient à 120 € : la perte est de 14,3 % alors que le mouvement haussier initial était déjà terminé.',
        'Avec un plan, vous auriez attendu un repli, défini un stop et limité votre risque à 2 % du portefeuille.',
      ],
      takeaway: 'Une hausse déjà réalisée n’est pas une opportunité tant que le risque de l’entrée n’est pas défini.',
    },
    exercise: ex(
      'Vous voyez un actif monter de 30 % en une journée et voulez l’acheter immédiatement. Quelle est la meilleure réaction ?',
      'Vérifier si un plan écrit existe ; sinon, attendre et ne pas acheter',
      'Acheter vite avant qu’il ne monte encore',
      'Acheter deux fois plus pour rattraper la hausse',
      'Sans plan écrit, l’achat est une décision émotionnelle : il vaut mieux s’abstenir et attendre un point d’entrée réfléchi.',
      'Exact : le plan passe avant l’émotion.',
    ),
    quiz: [
      q(
        'Le FOMO est…',
        'la peur de manquer une opportunité, qui pousse à acheter trop tard et trop vite',
        'une méthode d’analyse technique',
        'un ordre automatique de vente',
        'Le FOMO est un biais émotionnel : on craint de rater la hausse et on achète sans plan.',
        0,
      ),
      q(
        'Quel est le meilleur remède au FOMO ?',
        'Un plan écrit avec entrée, stop-loss et risque maximal',
        'Augmenter la taille de position pour rattraper le mouvement',
        'Regarder les réseaux sociaux pour confirmer son envie',
        'Le plan remplace l’impulsion par des règles définies à l’avance.',
        0,
      ),
    ],
    summary: [
      'Le FOMO pousse à acheter après une hausse déjà importante.',
      'Sans plan écrit, l’opération doit être reportée.',
      'Rater une occasion est sans danger ; une entrée impulsive peut coûter cher.',
    ],
    keyTerms: [
      { term: 'FOMO', definition: 'Peur de manquer une opportunité, qui conduit à des achats impulsifs.' },
      { term: 'Plan de trading', definition: 'Règles écrites définissant les conditions d’entrée, de sortie et le risque accepté.' },
    ],
  }),
  L({
    id: 'm6-l2',
    moduleId: 'psychology',
    title: 'Le plan de trading écrit',
    shortDescription: 'Fixer à l’avance ce que vous faites quand le marché bouge.',
    intro:
      'Un plan de trading est une liste de règles écrites avant d’ouvrir une position. Il décrit l’entrée, le stop-loss, l’objectif, la taille de position et les cas où l’on ne fait rien. Écrit à froid, il protège des décisions prises sous stress.',
    sections: [
      {
        title: 'Ce que contient un plan simple',
        body: [
          'Pour chaque opération : le scénario attendu (pourquoi le prix pourrait bouger), le niveau d’entrée, le niveau d’invalidation (stop-loss), l’objectif et la quantité calculée à partir du risque maximal.',
          'Le plan précise aussi ce qu’il ne faut pas faire : renforcer une position perdante hors plan, déplacer le stop pour éviter la perte, multiplier les opérations pour se rattraper.',
        ],
      },
      {
        title: 'Respecter le plan compte autant que le plan',
        body: [
          'Un plan qui n’est pas suivi ne sert à rien. Après chaque opération, notez si vous avez respecté vos règles : c’est cet indicateur, plus que le résultat du jour, qui dit si vous progressez.',
          'Le plan n’a pas besoin d’être complexe. Trois règles claires et respectées valent mieux qu’une stratégie sophistiquée abandonnée au premier mouvement contraire.',
        ],
        bullets: ['Entrée, stop, objectif, taille : quatre éléments écrits.', 'Déplacer le stop ou renforcer hors plan = violation.', 'Noter le respect des règles est un indicateur de progrès.'],
      },
    ],
    example: {
      title: 'Exemple : une fiche de plan en 4 lignes',
      body: [
        '« J’achète seulement si le prix clôture au-dessus de la résistance à 52 €. Stop à 48 € (risque de 4 €). Objectif à 62 €. Je risque 1 % de mon portefeuille, soit 10 € pour 10 000 € : quantité = 10 ÷ 4 = 2,5 actions. »',
        'Tant que ces conditions ne sont pas réunies, aucune opération n’est prise, même si le marché semble bouger.',
      ],
      takeaway: 'Un plan court et écrit est plus utile qu’une intention vague gardée en tête.',
    },
    exercise: ex(
      'Laquelle de ces décisions respecte un plan de trading ?',
      'Refuser d’acheter parce que le prix n’a pas atteint le niveau d’entrée prévu',
      'Acheter parce qu’un ami vient de gagner de l’argent sur cet actif',
      'Supprimer le stop-loss dès que la position perd 5 %',
      'Le plan fixe les conditions ; tant qu’elles ne sont pas remplies, on n’agit pas.',
      'Exact : la règle écrite prime sur l’impulsion.',
    ),
    quiz: [
      q(
        'Un plan de trading doit être défini…',
        'avant d’entrer en position, par écrit',
        'après avoir constaté la perte',
        'seulement par les professionnels',
        'Un plan se rédige à froid, avant l’émotion de l’opération.',
        0,
      ),
      q(
        'Pourquoi un plan écrit est-il plus fiable qu’une décision de dernière minute ?',
        'Parce qu’il limite l’influence des émotions et rend les choix vérifiables',
        'Parce qu’il garantit que toutes les opérations seront gagnantes',
        'Parce qu’il évite les frais de courtage',
        'Le plan est une barrière contre les décisions impulsives ; il ne garantit pas le résultat.',
        0,
      ),
    ],
    summary: [
      'Un plan écrit fixe entrée, stop, objectif et taille de position.',
      'Le respect du plan est le premier indicateur de discipline.',
      'Un plan simple et suivi vaut mieux qu’un plan complexe ignoré.',
    ],
    keyTerms: [
      { term: 'Discipline', definition: 'Capacité à appliquer ses règles même quand le marché et les émotions poussent à les contourner.' },
      { term: 'Niveau d’invalidation', definition: 'Prix au-delà duquel le scénario d’une opération n’est plus valable : c’est le stop-loss.' },
    ],
  }),
  L({
    id: 'm6-l3',
    moduleId: 'psychology',
    title: 'Le trade de vengeance',
    shortDescription: 'Éviter de vouloir « se refaire » immédiatement après une perte.',
    intro:
      'Après une perte, la colère peut pousser à reprendre immédiatement une position pour se refaire. C’est le trade de vengeance : la décision ne vient plus du marché mais de la volonté d’effacer la douleur.',
    sections: [
      {
        title: 'Pourquoi il aggrave la perte',
        body: [
          'La perte crée un sentiment d’injustice et un besoin de réparation immédiate. On augmente alors souvent la taille, on abaisse le stop-loss ou on entre sans vérifier le plan, ce qui rend la perte suivante plus probable et plus lourde.',
          'Deux pertes consécutives avec une taille doublée pèsent quatre fois plus qu’une perte initiale correctement dimensionnée : la série devient difficile à digérer.',
        ],
      },
      {
        title: 'La règle de pause',
        body: [
          'Instaurer une pause après une perte (par exemple 20 minutes ou la fin de la séance) casse le réflexe. On note ses émotions, on relit le plan, puis on décide calmement si une prochaine opération est justifiée.',
          'Une perte fait partie du métier : elle est le coût normal d’une prise de risque. La juger comme un échec personnel conduit au revenge trading.',
        ],
        bullets: ['Reconnaître les signes : envie de se refaire, taille qui augmente, stop déplacé.', 'Faire une pause après une perte.', 'La perte est un coût prévu, pas un affront.'],
      },
    ],
    example: {
      title: 'Exemple : deux pertes qui auraient pu en rester à une',
      body: [
        'Vous perdez 1 % sur une opération prévue. Agacé, vous entrez immédiatement sur le même actif avec une position trois fois plus grande et un stop plus lointain. Le marché continue de baisser : cette fois, la perte atteint 6 %.',
        'Avec une pause de 20 minutes, le second trade n’aurait probablement pas eu lieu, ou aurait respecté le même risque de 1 %.',
      ],
      takeaway: 'Vouloir se refaire tout de suite transforme une perte normale en perte exceptionnelle.',
    },
    exercise: ex(
      'Vous venez de perdre 1 % sur une opération. Que faites-vous selon une bonne gestion émotionnelle ?',
      'Vous mettez le trading en pause et relisez votre plan avant toute nouvelle décision',
      'Vous rouvrez tout de suite avec une taille plus grande pour récupérer la perte',
      'Vous doublez la position en cours pour moyenner à la baisse sans plan',
      'Le revenge trading augmente presque toujours le risque ; la pause permet de retrouver une décision rationnelle.',
      'Exact : la pause protège le capital et la lucidité.',
    ),
    quiz: [
      q(
        'Le trade de vengeance consiste à…',
        'reprendre position immédiatement pour effacer une perte, sous l’effet de la colère',
        'clôturer toutes ses positions après un gain',
        'placer un ordre stop-loss automatique',
        'C’est une réaction émotionnelle qui cherche à réparer la perte plutôt qu’à suivre le marché.',
        0,
      ),
      q(
        'Pourquoi une pause après une perte est-elle utile ?',
        'Elle laisse retomber l’émotion et permet de relire le plan avant d’agir',
        'Elle garantit que la prochaine opération sera gagnante',
        'Elle supprime les frais des opérations futures',
        'La pause casse le réflexe de vengeance et ramène la décision dans le cadre du plan.',
        0,
      ),
    ],
    summary: [
      'Le trade de vengeance naît du besoin de réparer une perte immédiatement.',
      'Il se traduit souvent par une taille plus grande et un stop déplacé.',
      'Une pause après une perte suffit souvent à éviter la spirale.',
    ],
    keyTerms: [
      { term: 'Trade de vengeance', definition: 'Opération prise pour se refaire après une perte, sans suivre de plan rationnel.' },
      { term: 'Moyenne à la baisse', definition: 'Achat supplémentaire d’un actif en baisse pour abaisser le prix moyen, souvent risqué s’il n’est pas planifié.' },
    ],
  }),
  createDrill('rr', { id: 'm6-l4', moduleId: 'psychology', title: 'Atelier : préparer son ratio risque/rendement', seed: 604 }),
  createDrill('drawdown', { id: 'm6-l5', moduleId: 'psychology', title: 'Atelier : accepter une baisse et calculer sa récupération', seed: 605 }),

  // ── Unité 7 : Analyse fondamentale ───────────────────────────────────────
  L({
    id: 'm7-l1',
    moduleId: 'fundamental',
    title: 'Lire un compte de résultat',
    shortDescription: 'Chiffre d’affaires, marge et bénéfice : les trois lignes à comprendre.',
    intro:
      'Le compte de résultat raconte comment une entreprise transforme ses ventes en bénéfice sur une période. Trois repères suffisent pour commencer : le chiffre d’affaires, la marge et le bénéfice net.',
    sections: [
      {
        title: 'Du chiffre d’affaires au bénéfice net',
        body: [
          'Le chiffre d’affaires mesure le total des ventes. On en retire le coût des marchandises et des services vendus pour obtenir la marge brute, puis les charges d’exploitation (salaires, loyer, recherche…) pour obtenir le résultat d’exploitation.',
          'Après les intérêts de la dette et l’impôt, on obtient le bénéfice net. Une entreprise peut donc vendre beaucoup et gagner peu si ses coûts sont trop élevés.',
        ],
      },
      {
        title: 'Marge, croissance et régularité',
        body: [
          'La marge nette (bénéfice net ÷ chiffre d’affaires) indique ce que l’entreprise conserve pour chaque euro vendu. Une marge élevée et stable est souvent le signe d’un avantage concurrentiel.',
          'La croissance du chiffre d’affaires ne suffit pas : il faut vérifier si elle s’accompagne de bénéfices ou si elle est achetée à perte. Comparer plusieurs années aide à distinguer une tendance d’un accident.',
        ],
        bullets: ['Chiffre d’affaires = total des ventes.', 'Bénéfice net = ce qui reste après toutes les charges, intérêts et impôts.', 'Marge nette = bénéfice net ÷ chiffre d’affaires.'],
      },
    ],
    example: {
      title: 'Exemple : deux entreprises au même chiffre d’affaires',
      body: [
        'L’entreprise A réalise 1 000 M€ de ventes et 100 M€ de bénéfice net, soit une marge de 10 %. L’entreprise B réalise aussi 1 000 M€ de ventes mais seulement 20 M€ de bénéfice, soit 2 % de marge.',
        'À cours et nombre d’actions identiques, A est plus rentable. Un investisseur regardera aussi si cette marge peut durer.',
      ],
      takeaway: 'Deux entreprises peuvent vendre autant et gagner très différemment : la marge raconte l’efficacité.',
    },
    exercise: ex(
      'Une entreprise réalise 500 M€ de chiffre d’affaires et 50 M€ de bénéfice net. Quelle est sa marge nette ?',
      '10 %',
      '50 %',
      '5 %',
      'Marge nette = bénéfice net ÷ chiffre d’affaires = 50 ÷ 500 = 0,10, soit 10 %.',
      'Exact : 50 ÷ 500 × 100 = 10 %.',
    ),
    quiz: [
      q(
        'Le bénéfice net d’une entreprise est…',
        'ce qui reste après toutes les charges, les intérêts et l’impôt',
        'le total de ses ventes',
        'le montant de sa dette',
        'Le bénéfice net est le résultat final du compte de résultat.',
        0,
      ),
      q(
        'Une marge nette élevée et stable suggère…',
        'que l’entreprise conserve une part importante de ses ventes et possède peut-être un avantage concurrentiel',
        'que l’action va forcément monter',
        'que l’entreprise n’a pas de concurrents',
        'Une marge élevée est un indice de rentabilité, mais elle ne garantit pas la performance boursière.',
        0,
      ),
    ],
    summary: [
      'Le compte de résultat va des ventes au bénéfice net.',
      'La marge nette mesure ce qui reste pour chaque euro vendu.',
      'Croissance et marge doivent être regardées ensemble.',
    ],
    keyTerms: [
      { term: 'Chiffre d’affaires', definition: 'Total des ventes réalisées par une entreprise sur une période.' },
      { term: 'Marge nette', definition: 'Bénéfice net rapporté au chiffre d’affaires, exprimé en pourcentage.' },
    ],
  }),
  L({
    id: 'm7-l2',
    moduleId: 'fundamental',
    title: 'La dette : un levier à double tranchant',
    shortDescription: 'Comprendre la dette nette, les intérêts et le risque de bilan.',
    intro:
      'Une entreprise peut emprunter pour investir ou racheter des actions. La dette amplifie les résultats quand tout va bien, mais elle pèse lourdement quand les ventes reculent.',
    sections: [
      {
        title: 'Lire la dette simplement',
        body: [
          'La dette nette correspond aux emprunts diminués de la trésorerie disponible. On la compare souvent au résultat d’exploitation (EBITDA) pour estimer le nombre d’années de bénéfices nécessaires pour la rembourser.',
          'Une dette nette de 2 fois l’EBITDA est généralement considérée comme raisonnable pour une entreprise stable ; au-delà de 3 à 4 fois, le risque augmente fortement, surtout si les taux d’intérêt sont élevés.',
        ],
      },
      {
        title: 'Le risque de bilan',
        body: [
          'Si les bénéfices baissent, les intérêts restent dus. Une entreprise trop endettée peut devoir vendre des actifs, réduire ses investissements ou lever des fonds à des conditions défavorables, ce qui pénalise les actionnaires.',
          'La dette n’est pas mauvaise en soi : utilisée pour des investissements rentables, elle peut créer de la valeur. Le problème vient de son niveau et de la capacité à la rembourser.',
        ],
        bullets: ['Dette nette = emprunts − trésorerie.', 'Dette nette / EBITDA = années de bénéfices pour rembourser.', 'Des intérêts fixes pèsent davantage quand les bénéfices baissent.'],
      },
    ],
    example: {
      title: 'Exemple : deux niveaux d’endettement',
      body: [
        'L’entreprise A a 1 200 M€ de dette nette pour 600 M€ d’EBITDA : ratio de 2,0. L’entreprise B a 1 800 M€ de dette pour 500 M€ d’EBITDA : ratio de 3,6.',
        'À activité égale, B est plus vulnérable : une baisse de 30 % de son EBITDA ferait passer son ratio à plus de 5, ce qui inquiéterait ses prêteurs.',
      ],
      takeaway: 'Un ratio d’endettement élevé laisse peu de marge de manœuvre si l’activité ralentit.',
    },
    exercise: ex(
      'Une entreprise a 900 M€ de dette nette et 300 M€ d’EBITDA. Quel est son ratio dette nette / EBITDA ?',
      '3,0',
      '0,33',
      '6,0',
      'On divise la dette nette par l’EBITDA : 900 ÷ 300 = 3,0.',
      'Exact : 900 ÷ 300 = 3,0 années d’EBITDA.',
    ),
    quiz: [
      q(
        'La dette nette correspond à…',
        'emprunts diminués de la trésorerie disponible',
        'total des ventes moins les charges',
        'bénéfice net divisé par le nombre d’actions',
        'La trésorerie disponible vient en déduction des emprunts.',
        0,
      ),
      q(
        'Pourquoi une dette élevée est-elle dangereuse quand les bénéfices baissent ?',
        'Parce que les intérêts restent à payer même si l’activité ralentit',
        'Parce que l’entreprise doit arrêter de vendre',
        'Parce que le cours de l’action devient obligatoirement nul',
        'Les charges d’intérêts sont fixes : elles pèsent plus lourd quand les revenus diminuent.',
        0,
      ),
    ],
    summary: [
      'Dette nette = emprunts − trésorerie.',
      'Plus le ratio dette nette / EBITDA est élevé, plus le bilan est fragile.',
      'La dette peut créer de la valeur si elle finance des investissements rentables.',
    ],
    keyTerms: [
      { term: 'Dette nette', definition: 'Endettement total d’une entreprise diminué de sa trésorerie disponible.' },
      { term: 'EBITDA', definition: 'Résultat avant intérêts, impôts, dépréciations et amortissements, utilisé pour comparer la rentabilité opérationnelle.' },
    ],
  }),
  L({
    id: 'm7-l3',
    moduleId: 'fundamental',
    title: 'Croissance, avantage concurrentiel et valorisation',
    shortDescription: 'Relier la qualité d’une entreprise au prix que l’on paie pour son action.',
    intro:
      'Une bonne entreprise n’est pas forcément un bon investissement si son action est déjà très chère. L’analyse fondamentale relie la qualité de l’entreprise (croissance, marges, avantage concurrentiel) au prix payé.',
    sections: [
      {
        title: 'Qu’est-ce qu’un avantage concurrentiel ?',
        body: [
          'Un avantage concurrentiel (ou « moat ») protège les marges de la concurrence : marque très forte, réseau d’utilisateurs, coûts de production plus bas, brevets ou effet de taille.',
          'Sans avantage durable, des marges élevées attirent les concurrents qui font baisser les prix. C’est pourquoi la régularité des marges dans le temps est un bon indice de la solidité d’une entreprise.',
        ],
      },
      {
        title: 'Qualité contre prix',
        body: [
          'Le PER et d’autres ratios de valorisation disent combien le marché paie pour les bénéfices actuels. Une entreprise de grande qualité avec un PER très élevé peut décevoir si sa croissance ralentit, car le prix intègre déjà beaucoup d’optimisme.',
          'À l’inverse, une action statistiquement bon marché peut rester bon marché longtemps si l’entreprise perd des parts de marché. La valorisation n’est qu’un point de départ, jamais une conclusion automatique.',
        ],
        bullets: ['Avantage concurrentiel = protection durable des marges.', 'Un bon business peut être un mauvais achat s’il est payé trop cher.', 'Comparer valorisation, croissance et risques simultanément.'],
      },
    ],
    example: {
      title: 'Exemple : même bénéfice, deux prix différents',
      body: [
        'Deux entreprises gagnent 2 € par action. L’action A cote 24 € (PER 12), l’action B cote 60 € (PER 30).',
        'B est deux fois et demie plus chère pour le même bénéfice actuel. Le marché attend donc une forte croissance de B. Si celle-ci n’arrive pas, le cours peut fortement baisser même si l’entreprise reste rentable.',
      ],
      takeaway: 'Le prix payé compte autant que la qualité de l’entreprise.',
    },
    exercise: ex(
      'Une entreprise de qualité exceptionnelle se paie 60 fois ses bénéfices. Que faut-il garder en tête ?',
      'Le cours intègre déjà des attentes très élevées : une déception ferait chuter le prix',
      'La qualité garantit un gain à long terme quel que soit le prix',
      'Un PER élevé signifie que l’action est bon marché',
      'Un PER très élevé suppose une croissance forte et durable ; si elle déçoit, la correction peut être sévère.',
      'Exact : la qualité ne protège pas du risque de surpayer.',
    ),
    quiz: [
      q(
        'Un avantage concurrentiel durable permet surtout…',
        'de protéger les marges face aux concurrents sur la durée',
        'de garantir un dividende chaque année',
        'd’empêcher le cours de baisser',
        'Le moat protège la rentabilité de l’entreprise face à la concurrence.',
        0,
      ),
      q(
        'Pourquoi une entreprise de grande qualité peut-elle être un mauvais achat ?',
        'Parce que son prix peut déjà intégrer des attentes de croissance très optimistes',
        'Parce qu’une entreprise de qualité ne verse jamais de dividende',
        'Parce que son PER est toujours inférieur à 5',
        'Le risque principal est de payer trop cher pour une qualité déjà connue du marché.',
        0,
      ),
    ],
    summary: [
      'Un avantage concurrentiel protège les marges dans le temps.',
      'La qualité ne suffit pas : le prix payé détermine le rendement futur.',
      'Une valorisation élevée suppose une croissance forte déjà anticipée par le marché.',
    ],
    keyTerms: [
      { term: 'Avantage concurrentiel (moat)', definition: 'Atout durable qui protège une entreprise de la concurrence et soutient ses marges.' },
      { term: 'Valorisation', definition: 'Évaluation du prix d’une entreprise ou d’une action par rapport à ses bénéfices, ses actifs ou sa croissance.' },
    ],
  }),
  createDrill('per', { id: 'm7-l4', moduleId: 'fundamental', title: 'Atelier : calculer un PER et un BPA', seed: 704 }),
  createDrill('yield', { id: 'm7-l5', moduleId: 'fundamental', title: 'Atelier : calculer un rendement du dividende', seed: 705 }),
];

export const CURRICULUM_1_MODULES = modules;
export const CURRICULUM_1_LESSONS = lessons;
