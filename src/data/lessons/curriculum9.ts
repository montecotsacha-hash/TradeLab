import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'review-4',
    order: 28,
    title: 'Révision : fondamental, crypto et macro',
    shortTitle: 'Révision 4',
    description: 'Valorisation, dette, crypto, devises et matières premières : les notions transversales.',
    illustration: 'scenario',
  },
  {
    id: 'review-5',
    order: 29,
    title: 'Révision : coûts, journal et sécurité',
    shortTitle: 'Révision 5',
    description: 'Frais, fiscalité, statistiques, sécurité et arnaques : protéger son capital et ses données.',
    illustration: 'journal',
  },
  {
    id: 'mastery',
    order: 30,
    title: 'Défi final',
    shortTitle: 'Défi final',
    description: 'Assembler toutes les compétences dans un plan complet et une routine durable.',
    illustration: 'risk-reward',
  },
];

const lessons: Lesson[] = [
  // ── Unité 28 : Révision fondamental, crypto et macro ─────────────────────
  L({
    id: 'm28-l1',
    moduleId: 'review-4',
    title: 'Révision : valorisation, dette et dividendes',
    shortDescription: 'Relier bénéfices, prix, endettement et rendement pour l’actionnaire.',
    intro:
      'L’analyse fondamentale tient en quelques relations : le PER compare le prix aux bénéfices, la dette nette rapporte les emprunts à l’EBITDA, et le rendement du dividende rapporte le revenu annuel au cours. Aucun de ces ratios ne suffit seul.',
    sections: [
      {
        title: 'Prix, bénéfices et dette',
        body: [
          'BPA = bénéfice net ÷ nombre d’actions ; PER = cours ÷ BPA. Un PER élevé suppose une forte croissance attendue, un PER faible peut signaler un risque. La dette nette ÷ EBITDA indique combien d’années de bénéfices opérationnels seraient nécessaires pour rembourser la dette : au-delà de 3 à 4, la fragilité augmente.',
        ],
      },
      {
        title: 'Dividendes et création de valeur',
        body: [
          'Le rendement du dividende = dividende annuel ÷ cours × 100. Un dividende durable est couvert par les bénéfices et la trésorerie. Un rachat d’actions réduit le nombre de titres et augmente le BPA, mais ne crée de la valeur que si le titre n’est pas surpayé.',
        ],
        bullets: ['PER = cours ÷ BPA.', 'Dette nette ÷ EBITDA élevé = bilan fragile.', 'Dividende durable = couvert par les bénéfices et la trésorerie.'],
      },
    ],
    example: {
      title: 'Exemple : lecture croisée',
      body: [
        'Bénéfice 300 M€, 100 M d’actions, cours 36 € : BPA = 3 €, PER = 12. Dette nette 900 M€ pour 300 M€ d’EBITDA : ratio de 3,0.',
        'L’action semble bon marché par rapport aux bénéfices, mais son endettement demande une surveillance si l’activité ralentit.',
      ],
      takeaway: 'Valorisation et solidité du bilan se lisent ensemble, jamais séparément.',
    },
    exercise: ex(
      'Une action cote 50 € et son bénéfice par action est de 2,50 €. Quel est son PER ?',
      '20',
      '2,5',
      '50',
      'PER = cours ÷ BPA = 50 ÷ 2,50 = 20.',
      'Exact : PER = 50 ÷ 2,50 = 20 fois les bénéfices.',
    ),
    quiz: [
      q(
        'Un ratio dette nette / EBITDA de 4 signifie que…',
        'la dette nette représente environ quatre années d’EBITDA, ce qui peut fragiliser l’entreprise',
        'l’entreprise a quatre fois plus de cash que de dette',
        'l’entreprise ne peut jamais faire faillite',
        'Plus le ratio est élevé, plus l’endettement pèse sur le bilan.',
        0,
      ),
      q(
        'Le rendement du dividende se calcule par…',
        'dividende annuel par action ÷ cours × 100',
        'cours ÷ bénéfice × 100',
        'dividende × nombre d’actions',
        'On rapporte le dividende annuel au prix de l’action.',
        0,
      ),
    ],
    summary: ['PER = cours ÷ BPA ; il dépend des attentes de croissance.', 'Dette nette / EBITDA mesure la solidité du bilan.', 'Le rendement du dividende n’est durable que s’il est couvert par les bénéfices.'],
    keyTerms: [
      { term: 'PER', definition: 'Cours de l’action divisé par le bénéfice par action.' },
      { term: 'Levier financier', definition: 'Recours à l’endettement pour financer l’activité, qui amplifie les résultats et les risques.' },
    ],
  }),
  L({
    id: 'm28-l2',
    moduleId: 'review-4',
    title: 'Révision : crypto, devises et matières premières',
    shortDescription: 'Relier clés privées, taux d’intérêt, change et contrats à terme.',
    intro:
      'Trois marchés, trois logiques : la crypto dépend de la garde des clés et de la confiance dans les réseaux ; le Forex réagit aux taux d’intérêt et à l’inflation ; les matières premières dépendent de l’offre, de la demande, des stocks et des contrats à terme.',
    sections: [
      {
        title: 'Crypto et devises',
        body: [
          'En crypto, la clé privée donne le contrôle : la laisser sur une plateforme expose au risque de contrepartie. Un stablecoin peut perdre sa parité. Sur le Forex, une hausse des taux d’intérêt attire les capitaux et soutient généralement la devise, surtout si elle est inattendue.',
        ],
      },
      {
        title: 'Matières premières',
        body: [
          'Le prix dépend des stocks et de l’équilibre offre-demande. Un ETF de matières premières négocie des contrats à terme : en contango, le renouvellement (roll) coûte de l’argent, ce qui peut faire baisser le fonds même quand le prix comptant stagne.',
        ],
        bullets: ['Clé privée = contrôle ; plateforme = risque de contrepartie.', 'Taux plus élevés = devise généralement soutenue.', 'Contango = coût de roll pour les ETF de matières premières.'],
      },
    ],
    example: {
      title: 'Exemple : devises et matières premières',
      body: [
        'La banque centrale surprend en relevant ses taux : la devise s’apprécie. Le même jour, les stocks de pétrole augmentent fortement : le prix du baril baisse.',
        'Chaque marché réagit à ses propres fondamentaux : taux et capitaux pour le Forex, stocks et production pour l’énergie.',
      ],
      takeaway: 'Identifier le bon facteur explicatif évite de lire un marché avec les lunettes d’un autre.',
    },
    exercise: ex(
      'Une banque centrale relève ses taux de façon inattendue. Que fait généralement la devise du pays ?',
      'Elle tend à s’apprécier car les placements dans cette devise deviennent plus rémunérateurs',
      'Elle baisse toujours de 10 %',
      'Elle est automatiquement remplacée par une cryptomonnaie',
      'La hausse inattendue des taux attire les capitaux et soutient la devise.',
      'Exact : taux plus élevés et surprise positive soutiennent la devise.',
    ),
    quiz: [
      q(
        'En contango, un ETF de matières premières…',
        'subit un coût de roll car les contrats lointains sont plus chers que les contrats proches',
        'gagne automatiquement la différence',
        'détient toujours le baril physique',
        'Le renouvellement des contrats coûte en contango.',
        0,
      ),
      q(
        'Pourquoi les actifs laissés sur une plateforme crypto présentent-ils un risque de contrepartie ?',
        'Parce que la plateforme détient les clés et peut faire faillite ou bloquer les retraits',
        'Parce que la blockchain s’arrête le week-end',
        'Parce que le Bitcoin ne peut pas être transféré',
        'Sans contrôle des clés privées, vous dépendez de la solvabilité de la plateforme.',
        0,
      ),
    ],
    summary: ['La garde des clés privées est le cœur du risque crypto.', 'Les taux d’intérêt et les surprises monétaires guident les devises.', 'Stocks, offre-demande et roll déterminent les matières premières.'],
    keyTerms: [
      { term: 'Contrepartie', definition: 'Risque que le tiers détenant vos actifs fasse défaut.' },
      { term: 'Contango', definition: 'Situation où les contrats à terme lointains sont plus chers que les contrats proches.' },
    ],
  }),
  createDrill('per', { id: 'm28-l3', moduleId: 'review-4', title: 'Atelier de révision : PER et BPA', seed: 2803 }),
  createDrill('fx', { id: 'm28-l4', moduleId: 'review-4', title: 'Atelier de révision : conversion de devise', seed: 2804 }),
  createDrill('yield', { id: 'm28-l5', moduleId: 'review-4', title: 'Atelier de révision : rendement du dividende', seed: 2805 }),

  // ── Unité 29 : Révision coûts, journal et sécurité ───────────────────────
  L({
    id: 'm29-l1',
    moduleId: 'review-5',
    title: 'Révision : frais, fiscalité et rendement net',
    shortDescription: 'Ce qui reste vraiment dans votre poche.',
    intro:
      'Le rendement qui compte est le rendement net : après les frais de courtage, le spread, les frais de gestion, le change et les impôts. Un investisseur informé raisonne toujours en net.',
    sections: [
      {
        title: 'Frais et fréquence',
        body: [
          'Chaque aller-retour coûte environ 0,20 % avec 0,10 % de frais par ordre (hors spread), et bien davantage en conditions réelles avec le glissement. Répétés souvent, ces coûts peuvent dépasser le gain de la stratégie. Les frais de gestion annuels pèsent aussi sur le rendement composé.',
        ],
      },
      {
        title: 'Fiscalité',
        body: [
          'La plus-value n’est généralement imposée qu’à la vente, pas quand le cours monte. Les dividendes sont imposables lorsqu’ils sont versés. Les règles dépendent du pays et du compte : vérifiez auprès d’un professionnel.',
        ],
        bullets: ['Raisonner en rendement net de tous les frais.', 'La fréquence amplifie les coûts.', 'Plus-value imposable à la vente en principe.'],
      },
    ],
    example: {
      title: 'Exemple : 2 % brut ne vaut pas 2 % net',
      body: [
        'Un placement rapporte 2 % brut par an. Les frais de gestion (0,5 %) et le spread (0,3 %) réduisent le rendement net à environ 1,2 %.',
        'Sur 10 000 € et 10 ans, l’écart représente une différence significative de capital final.',
      ],
      takeaway: 'Toujours comparer les performances nettes : les frais se paient dans tous les cas.',
    },
    exercise: ex(
      'Un portefeuille réalise 40 allers-retours par an pour 0,20 % de coût par aller-retour. Quel est le coût annuel en pourcentage du capital ?',
      '8 %',
      '0,80 %',
      '0,20 %',
      '40 × 0,20 % = 8 % du capital sur l’année.',
      'Exact : 40 × 0,20 % = 8 %.',
    ),
    quiz: [
      q(
        'La plus-value latente d’un actif non vendu est…',
        'généralement non imposable tant que la vente n’a pas eu lieu',
        'imposée chaque jour',
        'toujours exonérée',
        'L’imposition intervient en principe lors de la cession.',
        0,
      ),
      q(
        'Pour comparer deux stratégies, il faut regarder…',
        'leur performance nette de tous les frais et de la fiscalité applicable',
        'leur performance brute',
        'uniquement le nombre de trades',
        'Seule la performance nette reflète ce que l’investisseur conserve réellement.',
        0,
      ),
    ],
    summary: ['Le rendement net est le seul qui compte.', 'La fréquence des trades multiplie les coûts.', 'La fiscalité dépend du pays et du compte : vérifiez avant d’agir.'],
    keyTerms: [
      { term: 'Rendement net', definition: 'Rendement après déduction de tous les frais et impôts.' },
      { term: 'Plus-value latente', definition: 'Gain non encore réalisé tant que l’actif n’est pas vendu.' },
    ],
  }),
  L({
    id: 'm29-l2',
    moduleId: 'review-5',
    title: 'Révision : sécurité, arnaques et réglementation',
    shortDescription: 'Les réflexes qui protègent votre argent et vos comptes.',
    intro:
      'La sécurité financière repose sur quelques principes simples : méfiance devant les rendements garantis, protection de ses accès, vérification des intermédiaires et respect de l’intégrité du marché.',
    sections: [
      {
        title: 'Reconnaître les arnaques',
        body: [
          'Un rendement élevé et garanti sans risque, une pression pour recruter de nouveaux membres ou des retraits conditionnés sont des signaux de Ponzi. Un groupe qui coordonne l’achat d’un actif peu liquide avant de revendre est une manipulation de type pump and dump.',
        ],
      },
      {
        title: 'Protéger ses accès et vérifier les acteurs',
        body: [
          'Utilisez des mots de passe uniques, activez la 2FA par application et ne partagez jamais mot de passe, code 2FA ni clé privée. Vérifiez l’enregistrement d’un conseiller ou d’une plateforme auprès de l’AMF ou de l’autorité locale, et identifiez tout conflit d’intérêts.',
        ],
        bullets: ['Rendement élevé garanti = signal d’alerte.', 'Ne jamais partager ses codes ou clés privées.', 'Vérifier l’enregistrement et la rémunération.'],
      },
    ],
    example: {
      title: 'Exemple : un message qui demande votre code 2FA',
      body: [
        'Un faux service client vous demande votre code de double authentification pour « annuler un virement suspect ». C’est une tentative de fraude.',
        'Vous contactez la plateforme par vous-même et ne transmettez jamais le code.',
      ],
      takeaway: 'Aucun service légitime ne demande jamais votre mot de passe, votre code 2FA ou votre clé privée.',
    },
    exercise: ex(
      'Un placement promet 8 % par mois garantis sans risque. Quelle est la bonne décision ?',
      'Refuser : c’est un signal d’alerte typique d’arnaque de type Ponzi',
      'Investir une grosse somme pour en profiter vite',
      'Recruter des proches pour gagner une commission',
      'Rendement élevé + « garanti sans risque » = contradiction économique et signal d’arnaque.',
      'Exact : ne jamais investir devant une promesse de rendement garanti anormalement élevé.',
    ),
    quiz: [
      q(
        'Quelle pratique est un signe classique de manipulation de cours ?',
        'Coordonner l’achat d’un actif peu liquide par des rumeurs puis revendre en masse',
        'Publier ses règles de gestion du risque',
        'Utiliser un ordre limite',
        'C’est le schéma du pump and dump, interdit et dangereux pour les derniers acheteurs.',
        0,
      ),
      q(
        'Que ne faut-il jamais partager ?',
        'Son mot de passe, son code 2FA et sa clé privée',
        'Sa méthode d’analyse',
        'Sa liste de favoris',
        'Ces éléments donnent accès à vos comptes et à vos actifs.',
        0,
      ),
    ],
    summary: ['Rendement élevé garanti sans risque = signal d’alerte.', 'Mots de passe, codes 2FA et clés privées ne se partagent jamais.', 'Vérifier l’enregistrement des intermédiaires et les conflits d’intérêts est un réflexe.'],
    keyTerms: [
      { term: 'Ponzi', definition: 'Système frauduleux qui paie les anciens avec l’argent des nouveaux.' },
      { term: '2FA', definition: 'Double authentification : deuxième vérification d’identité en plus du mot de passe.' },
    ],
  }),
  createDrill('fees', { id: 'm29-l3', moduleId: 'review-5', title: 'Atelier de révision : frais et rendement net', seed: 2903 }),
  createDrill('expectancy', { id: 'm29-l4', moduleId: 'review-5', title: 'Atelier de révision : espérance et prise de décision', seed: 2904 }),
  createDrill('drawdown', { id: 'm29-l5', moduleId: 'review-5', title: 'Atelier de révision : drawdown et risque de ruine', seed: 2905 }),

  // ── Unité 30 : Défi final ────────────────────────────────────────────────
  L({
    id: 'm30-l1',
    moduleId: 'mastery',
    title: 'Construire son plan de trading complet',
    shortDescription: 'Assembler entrée, sortie, risque, contexte et routine dans une fiche unique.',
    intro:
      'Vous avez parcouru les marchés, les graphiques, le risque, la psychologie, les stratégies et les coûts. Il reste à rassembler tout cela dans un plan simple, écrit et applicable dès la prochaine séance.',
    sections: [
      {
        title: 'La fiche de plan',
        body: [
          'Un plan complet tient sur une page : objectif et horizon, marchés et conditions de marché autorisées, règles d’entrée précises, stop-loss et objectif, risque maximal par opération, taille maximale par position, règles de sortie et interdictions.',
          'Ajoutez la routine : préparation avant la séance, nombre maximal d’opérations par jour, pause après une perte, journal systématique et revue hebdomadaire des statistiques et du respect des règles.',
        ],
      },
      {
        title: 'Le tester avant de le suivre',
        body: [
          'Avant d’appliquer le plan en réel, vérifiez-le sur des exemples passés et calculez l’espérance après frais. Commencez petit, mesurez, puis ajustez uniquement après un échantillon suffisant.',
        ],
        bullets: ['Entrée, stop, objectif, taille, risque : écrits.', 'Routine et journal font partie du plan.', 'Ajuster après un échantillon suffisant, pas après chaque perte.'],
      },
    ],
    example: {
      title: 'Exemple : plan d’un étudiant',
      body: [
        '« Je trade sur les actions et ETF uniquement. J’entre sur cassure confirmée avec volume, stop sous la figure, risque 1 % du capital, objectif au moins 2 fois le risque. Deux opérations maximum par jour, pause après une perte, journal obligatoire. »',
        'Ce plan est simple, vérifiable et mesurable : chaque trade peut être jugé comme conforme ou non.',
      ],
      takeaway: 'Un plan complet n’est pas complexe : il est clair, écrit et vérifiable.',
    },
    exercise: ex(
      'Lequel de ces éléments ne fait pas partie d’un plan de trading sain ?',
      'La certitude que chaque opération sera gagnante',
      'Le risque maximal par opération',
      'Le niveau du stop-loss et de l’objectif',
      'Un plan sain fixe des règles de risque, pas une promesse de gain.',
      'Exact : aucun plan ne peut garantir que chaque trade sera gagnant.',
    ),
    quiz: [
      q(
        'Un plan de trading complet doit préciser…',
        'les conditions d’entrée, le stop-loss, l’objectif, la taille et le risque maximal',
        'uniquement les actifs à la mode',
        'le nom du prochain gagnant',
        'Le plan décrit les règles qui rendent les décisions vérifiables.',
        0,
      ),
      q(
        'Quand faut-il ajuster les règles d’une stratégie ?',
        'Après avoir observé un échantillon suffisant et analysé les statistiques du journal',
        'Après chaque trade perdant',
        'Après chaque trade gagnant',
        'Ajuster sous l’émotion détruit la stratégie ; l’analyse demande des données.',
        0,
      ),
    ],
    summary: ['Un plan complet tient sur une page : contexte, entrée, sortie, risque, routine.', 'Le respect du plan est mesurable et se note dans le journal.', 'On ajuste une stratégie sur la durée, pas sous le coup d’une émotion.'],
    keyTerms: [
      { term: 'Routine de trading', definition: 'Ensemble des habitudes de préparation, d’exécution et de revue qui encadrent les opérations.' },
      { term: 'Revue hebdomadaire', definition: 'Analyse régulière du journal, des statistiques et du respect des règles.' },
    ],
  }),
  L({
    id: 'm30-l2',
    moduleId: 'mastery',
    title: 'Après le parcours : routine, série et progression continue',
    shortDescription: 'Transformer les 150 leçons en habitudes durables.',
    intro:
      'Terminer les 150 leçons est un accomplissement, pas une fin. La progression vient désormais de la répétition : une routine régulière, une série de jours d’entraînement et une revue honnête de son journal.',
    sections: [
      {
        title: 'Une routine simple et tenable',
        body: [
          'Choisissez un créneau court mais régulier : par exemple dix minutes par jour pour réviser une leçon, mettre à jour votre journal ou analyser un exemple de marché. La régularité compte plus que l’intensité : c’est ce qui construit la série.',
          'Avant chaque séance : vérifiez le contexte du marché, relisez votre plan et fixez un nombre maximal d’opérations. Après : notez le respect du plan, pas seulement le résultat.',
        ],
      },
      {
        title: 'Continuer à progresser',
        body: [
          'Refaites les quiz des leçons difficiles, relisez les fiches d’actifs pour observer les marchés, interrogez TradeCoach sur les notions qui vous résistent : notre objectif reste pédagogique, aucun signal, aucune promesse de gain.',
          'Les marchés changent de régime. Ce qui fonctionne aujourd’hui doit être réévalué régulièrement avec des statistiques honnêtes et un risque toujours contrôlé.',
        ],
        bullets: ['La régularité construit la série et les compétences.', 'Noter le respect du plan, pas seulement le gain.', 'Réévaluer la stratégie quand le marché change de régime.'],
      },
    ],
    example: {
      title: 'Exemple : 10 minutes par jour',
      body: [
        'Chaque matin, vous relisez une leçon de la veille et notez votre plan. Une fois par semaine, vous analysez vos statistiques et décidez de conserver ou d’ajuster une règle.',
        'Sur un mois, ces dix minutes quotidiennes représentent plus de cinq heures d’entraînement structuré.',
      ],
      takeaway: 'La régularité et la revue honnête transforment la connaissance en compétence.',
    },
    exercise: ex(
      'Quelle habitude renforce le plus durablement votre progression après le parcours ?',
      'Une séance courte et régulière avec journal et revue hebdomadaire des règles',
      'Trader le plus possible chaque jour sans plan',
      'Chercher des signaux garantis sur les réseaux sociaux',
      'La constance dans l’entraînement et l’analyse de ses décisions développe les compétences.',
      'Exact : régularité + journal + revue = progression durable.',
    ),
    quiz: [
      q(
        'Pourquoi la régularité est-elle plus importante que l’intensité ponctuelle ?',
        'Parce qu’elle installe des habitudes et entretient la série d’apprentissage',
        'Parce qu’elle garantit des gains sur les marchés',
        'Parce qu’elle supprime tous les frais',
        'Les petites actions répétées chaque jour construisent des compétences durables.',
        0,
      ),
      q(
        'Quel est le bon usage de TradeCoach après le parcours ?',
        'Réviser les notions et clarifier les données de marché, sans attendre de signal',
        'Multiplier les opérations sans plan pour aller vite',
        'Considérer les gains passés comme un revenu garanti',
        'TradeCoach est un assistant pédagogique local, pas une source de recommandation.',
        0,
      ),
    ],
    summary: ['La progression continue repose sur une routine régulière.', 'Le journal et la revue hebdomadaire guident les ajustements.', 'La régularité, le journal et la revue hebdomadaire restent les piliers du progrès.'],
    keyTerms: [
      { term: 'Série (streak)', definition: 'Nombre de jours consécutifs avec au moins une leçon validée.' },
      { term: 'Revue de performance', definition: 'Analyse régulière de son journal et de ses statistiques pour améliorer ses décisions.' },
    ],
  }),
  createDrill('dca', { id: 'm30-l3', moduleId: 'mastery', title: 'Défi final : plan d’investissement programmé', seed: 3003 }),
  createDrill('size', { id: 'm30-l4', moduleId: 'mastery', title: 'Défi final : dimensionner une position', seed: 3004 }),
  createDrill('expectancy', { id: 'm30-l5', moduleId: 'mastery', title: 'Défi final : espérance de la stratégie', seed: 3005 }),
];

export const CURRICULUM_9_MODULES = modules;
export const CURRICULUM_9_LESSONS = lessons;
