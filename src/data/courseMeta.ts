// Fichier généré depuis src/data/course.ts (métadonnées seules, sans le contenu des leçons).
// La cohérence avec les leçons complètes est vérifiée par src/domain/courseMeta.test.ts.
import type { BadgeDefinition, CourseModule } from '../types';

export interface LessonMeta {
  id: string;
  moduleId: string;
  title: string;
  shortDescription: string;
  durationMinutes: number;
}

export const COURSE_MODULES: CourseModule[] = [
  {
    "id": "markets",
    "order": 1,
    "title": "Comprendre les marchés",
    "shortTitle": "Marchés",
    "description": "Actions, cryptomonnaies, Forex, indices et matières premières : qui est quoi ?",
    "illustration": "shares"
  },
  {
    "id": "basics",
    "order": 2,
    "title": "Les bases du trading",
    "shortTitle": "Bases",
    "description": "Achat, vente, prix d’entrée et de sortie, ordres au marché et limites, volatilité.",
    "illustration": "market-order"
  },
  {
    "id": "charts",
    "order": 3,
    "title": "Comprendre les graphiques",
    "shortTitle": "Graphiques",
    "description": "Chandeliers, supports et résistances, tendances, volumes et indicateurs.",
    "illustration": "candlesticks"
  },
  {
    "id": "risk",
    "order": 4,
    "title": "Gestion du risque",
    "shortTitle": "Risque",
    "description": "Capital, risque par opération, stop-loss, diversification et dangers du levier.",
    "illustration": "risk-reward"
  },
  {
    "id": "practice",
    "order": 5,
    "title": "Pratique",
    "shortTitle": "Pratique",
    "description": "Exercices interactifs, situations fictives, QCM et études de cas chiffrées.",
    "illustration": "journal"
  },
  {
    "id": "psychology",
    "order": 6,
    "title": "Psychologie du trader",
    "shortTitle": "Psychologie",
    "description": "FOMO, plan écrit, trades de vengeance : comprendre ses émotions pour mieux décider.",
    "illustration": "thinking"
  },
  {
    "id": "fundamental",
    "order": 7,
    "title": "Analyse fondamentale",
    "shortTitle": "Fondamental",
    "description": "Comptes, marges, dette et valorisation : regarder l’entreprise derrière le cours.",
    "illustration": "scenario"
  },
  {
    "id": "patterns",
    "order": 8,
    "title": "Figures chartistes",
    "shortTitle": "Figures",
    "description": "Cassures, drapeaux, triangles et retournements : lire les structures de prix.",
    "illustration": "chart"
  },
  {
    "id": "indicators",
    "order": 9,
    "title": "Indicateurs techniques",
    "shortTitle": "Indicateurs",
    "description": "Moyennes mobiles, RSI, MACD et bandes de Bollinger sans faux signaux.",
    "illustration": "indicators"
  },
  {
    "id": "risk-advanced",
    "order": 10,
    "title": "Risque avancé",
    "shortTitle": "Risque avancé",
    "description": "Corrélation, séries de pertes, levier et liquidation : protéger le capital durablement.",
    "illustration": "leverage"
  },
  {
    "id": "orders",
    "order": 11,
    "title": "Ordres et exécution",
    "shortTitle": "Ordres",
    "description": "Limites, stop, spread, glissement et liquidité : ce qui se passe vraiment à l’exécution.",
    "illustration": "limit-order"
  },
  {
    "id": "strategies",
    "order": 12,
    "title": "Stratégies de trading",
    "shortTitle": "Stratégies",
    "description": "Suivi de tendance, retour à la moyenne et construction d’un plan complet.",
    "illustration": "risk-reward"
  },
  {
    "id": "stocks-deep",
    "order": 13,
    "title": "Actions et valorisation",
    "shortTitle": "Actions +++",
    "description": "Résultats, attentes du marché, dividendes et rachats d’actions.",
    "illustration": "shares"
  },
  {
    "id": "crypto-deep",
    "order": 14,
    "title": "Crypto et DeFi",
    "shortTitle": "Crypto +++",
    "description": "Clés privées, stablecoins, staking et risques spécifiques aux actifs numériques.",
    "illustration": "crypto"
  },
  {
    "id": "forex-macro",
    "order": 15,
    "title": "Forex et macroéconomie",
    "shortTitle": "Macro",
    "description": "Taux d’intérêt, inflation et annonces économiques : ce qui fait bouger les devises.",
    "illustration": "forex"
  },
  {
    "id": "commodities-deep",
    "order": 16,
    "title": "Matières premières",
    "shortTitle": "Matières 1res",
    "description": "Offre, demande, stocks et contrats à terme : comprendre les marchés physiques.",
    "illustration": "commodities"
  },
  {
    "id": "etf-passive",
    "order": 17,
    "title": "ETF et gestion passive",
    "shortTitle": "ETF",
    "description": "Frais, suivi d’indice, diversification et risque de change des fonds indiciels.",
    "illustration": "diversification"
  },
  {
    "id": "stats-journal",
    "order": 18,
    "title": "Statistiques du journal",
    "shortTitle": "Journal +",
    "description": "Lire ses statistiques sans se raconter d’histoires : taux de réussite, échantillon et biais.",
    "illustration": "journal"
  },
  {
    "id": "costs-tax",
    "order": 19,
    "title": "Frais, fiscalité et rendement net",
    "shortTitle": "Coûts & fisc",
    "description": "Spread, frais de gestion, change et principes généraux de fiscalité.",
    "illustration": "scenario"
  },
  {
    "id": "algo",
    "order": 20,
    "title": "Trading algorithmique",
    "shortTitle": "Algo",
    "description": "Règles automatiques, backtest et surapprentissage : ce que l’algorithme peut et ne peut pas faire.",
    "illustration": "indicators"
  },
  {
    "id": "security",
    "order": 21,
    "title": "Sécurité et arnaques",
    "shortTitle": "Sécurité",
    "description": "Reconnaître les promesses frauduleuses et protéger ses comptes.",
    "illustration": "thinking"
  },
  {
    "id": "case-studies",
    "order": 22,
    "title": "Études de cas",
    "shortTitle": "Cas pratiques",
    "description": "Bulles spéculatives et faillites de plateformes : tirer les leçons des épisodes réels.",
    "illustration": "scenario"
  },
  {
    "id": "math-trading",
    "order": 23,
    "title": "Mathématiques du trading",
    "shortTitle": "Maths",
    "description": "Pourcentages, rendements composés et probabilités : les pièges de l’intuition.",
    "illustration": "position-size"
  },
  {
    "id": "regulation-ethics",
    "order": 24,
    "title": "Réglementation et éthique",
    "shortTitle": "Régulation",
    "description": "Abus de marché, manipulation et conflits d’intérêts : les règles du jeu.",
    "illustration": "thinking"
  },
  {
    "id": "review-1",
    "order": 25,
    "title": "Révision : marchés et bases",
    "shortTitle": "Révision 1",
    "description": "Actions, obligations, ETF, indices, ordres, frais : tout ce qu’il faut savoir sans hésiter.",
    "illustration": "shares"
  },
  {
    "id": "review-2",
    "order": 26,
    "title": "Révision : graphiques et risque",
    "shortTitle": "Révision 2",
    "description": "Tendances, figures, chandeliers, stops et dimensionnement : les réflexes essentiels.",
    "illustration": "chart"
  },
  {
    "id": "review-3",
    "order": 27,
    "title": "Révision : psychologie et stratégies",
    "shortTitle": "Révision 3",
    "description": "Biais émotionnels, discipline, suivi de tendance et retour à la moyenne.",
    "illustration": "thinking"
  },
  {
    "id": "review-4",
    "order": 28,
    "title": "Révision : fondamental, crypto et macro",
    "shortTitle": "Révision 4",
    "description": "Valorisation, dette, crypto, devises et matières premières : les notions transversales.",
    "illustration": "scenario"
  },
  {
    "id": "review-5",
    "order": 29,
    "title": "Révision : coûts, journal et sécurité",
    "shortTitle": "Révision 5",
    "description": "Frais, fiscalité, statistiques, sécurité et arnaques : protéger son capital et ses données.",
    "illustration": "journal"
  },
  {
    "id": "mastery",
    "order": 30,
    "title": "Défi final",
    "shortTitle": "Défi final",
    "description": "Assembler toutes les compétences dans un plan complet et une routine durable.",
    "illustration": "risk-reward"
  }
];

export const LESSONS_META: LessonMeta[] = [
  {
    "id": "m1-l1",
    "moduleId": "markets",
    "title": "Qu'est-ce qu'une action ?",
    "shortDescription": "Découvrir ce que représente une part d'entreprise et d'où vient son prix.",
    "durationMinutes": 6
  },
  {
    "id": "m1-l2",
    "moduleId": "markets",
    "title": "Qu'est-ce qu'une cryptomonnaie ?",
    "shortDescription": "Comprendre les actifs numériques, leur utilité et leur forte volatilité.",
    "durationMinutes": 6
  },
  {
    "id": "m1-l3",
    "moduleId": "markets",
    "title": "Qu'est-ce que le Forex ?",
    "shortDescription": "Comprendre le marché des devises et la lecture d'une paire de change.",
    "durationMinutes": 6
  },
  {
    "id": "m1-l4",
    "moduleId": "markets",
    "title": "Qu'est-ce qu'un indice ?",
    "shortDescription": "Comprendre comment un indice résume la performance d'un groupe d'actions.",
    "durationMinutes": 5
  },
  {
    "id": "m1-l5",
    "moduleId": "markets",
    "title": "Qu'est-ce qu'une matière première ?",
    "shortDescription": "Découvrir l'or, le pétrole et les autres ressources échangées sur les marchés.",
    "durationMinutes": 5
  },
  {
    "id": "m2-l1",
    "moduleId": "basics",
    "title": "Achat et vente",
    "shortDescription": "Comprendre ce qui se passe concrètement quand vous ouvrez puis fermez une position.",
    "durationMinutes": 6
  },
  {
    "id": "m2-l2",
    "moduleId": "basics",
    "title": "Prix d'entrée et prix de sortie",
    "shortDescription": "Calculer un résultat et une performance en pourcentage sans se tromper de base.",
    "durationMinutes": 6
  },
  {
    "id": "m2-l3",
    "moduleId": "basics",
    "title": "Ordres au marché",
    "shortDescription": "Comprendre l'ordre qui privilégie l'exécution immédiate au prix disponible.",
    "durationMinutes": 5
  },
  {
    "id": "m2-l4",
    "moduleId": "basics",
    "title": "Ordres limites",
    "shortDescription": "Comprendre comment fixer soi-même un prix maximum d'achat ou minimum de vente.",
    "durationMinutes": 5
  },
  {
    "id": "m2-l5",
    "moduleId": "basics",
    "title": "Volatilité",
    "shortDescription": "Mesurer l'ampleur des variations d'un prix et comprendre son impact sur le risque.",
    "durationMinutes": 6
  },
  {
    "id": "m3-l1",
    "moduleId": "charts",
    "title": "Chandeliers japonais",
    "shortDescription": "Lire en un coup d'œil l'ouverture, la clôture, le plus haut et le plus bas d'une période.",
    "durationMinutes": 6
  },
  {
    "id": "m3-l2",
    "moduleId": "charts",
    "title": "Supports et résistances",
    "shortDescription": "Repérer les zones où le prix a déjà réagi et où l'offre et la demande peuvent s'inverser.",
    "durationMinutes": 6
  },
  {
    "id": "m3-l3",
    "moduleId": "charts",
    "title": "Tendances",
    "shortDescription": "Identifier la direction dominante d'un marché sans confondre mouvement et certitude.",
    "durationMinutes": 6
  },
  {
    "id": "m3-l4",
    "moduleId": "charts",
    "title": "Volumes",
    "shortDescription": "Utiliser le nombre de transactions pour juger la conviction derrière un mouvement.",
    "durationMinutes": 5
  },
  {
    "id": "m3-l5",
    "moduleId": "charts",
    "title": "Indicateurs techniques",
    "shortDescription": "Comprendre à quoi servent les moyennes mobiles, le RSI et les autres outils dérivés des prix.",
    "durationMinutes": 6
  },
  {
    "id": "m4-l1",
    "moduleId": "risk",
    "title": "Le capital",
    "shortDescription": "Comprendre pourquoi le capital disponible est votre première protection.",
    "durationMinutes": 5
  },
  {
    "id": "m4-l2",
    "moduleId": "risk",
    "title": "Risque par opération",
    "shortDescription": "Calculer une taille de position à partir du capital, du stop-loss et de la perte acceptée.",
    "durationMinutes": 7
  },
  {
    "id": "m4-l3",
    "moduleId": "risk",
    "title": "Stop-loss",
    "shortDescription": "Comprendre ce niveau de sortie automatique, son utilité et ses limites.",
    "durationMinutes": 6
  },
  {
    "id": "m4-l4",
    "moduleId": "risk",
    "title": "Ratio risque/rendement",
    "shortDescription": "Comparer le gain potentiel au risque pris, sans oublier le taux de réussite.",
    "durationMinutes": 6
  },
  {
    "id": "m4-l5",
    "moduleId": "risk",
    "title": "Diversification",
    "shortDescription": "Répartir son portefeuille pour éviter que tout dépende d'une seule position.",
    "durationMinutes": 5
  },
  {
    "id": "m4-l6",
    "moduleId": "risk",
    "title": "Effet de levier et dangers",
    "shortDescription": "Comprendre comment emprunter pour amplifier une exposition amplifie aussi les pertes.",
    "durationMinutes": 6
  },
  {
    "id": "m5-l1",
    "moduleId": "practice",
    "title": "Exercice : calculer une taille de position",
    "shortDescription": "Mettre en pratique la formule de risque avec un cas chiffré complet.",
    "durationMinutes": 6
  },
  {
    "id": "m5-l2",
    "moduleId": "practice",
    "title": "Analyser une situation fictive",
    "shortDescription": "Confronter plusieurs choix face à un scénario imaginaire, sans chercher la certitude.",
    "durationMinutes": 6
  },
  {
    "id": "m5-l3",
    "moduleId": "practice",
    "title": "Questions à choix multiples",
    "shortDescription": "Vérifier ses acquis sur les marchés, les ordres, le risque et les graphiques.",
    "durationMinutes": 6
  },
  {
    "id": "m5-l4",
    "moduleId": "practice",
    "title": "Études de cas",
    "shortDescription": "Analyser deux cas complets, chiffres et frais inclus.",
    "durationMinutes": 7
  },
  {
    "id": "m6-l1",
    "moduleId": "psychology",
    "title": "Le FOMO : peur de manquer une opportunité",
    "shortDescription": "Reconnaître l’envie d’acheter trop vite et la canaliser.",
    "durationMinutes": 5
  },
  {
    "id": "m6-l2",
    "moduleId": "psychology",
    "title": "Le plan de trading écrit",
    "shortDescription": "Fixer à l’avance ce que vous faites quand le marché bouge.",
    "durationMinutes": 5
  },
  {
    "id": "m6-l3",
    "moduleId": "psychology",
    "title": "Le trade de vengeance",
    "shortDescription": "Éviter de vouloir « se refaire » immédiatement après une perte.",
    "durationMinutes": 5
  },
  {
    "id": "m6-l4",
    "moduleId": "psychology",
    "title": "Atelier : préparer son ratio risque/rendement",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : préparer son ratio risque/rendement.",
    "durationMinutes": 4
  },
  {
    "id": "m6-l5",
    "moduleId": "psychology",
    "title": "Atelier : accepter une baisse et calculer sa récupération",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : accepter une baisse et calculer sa récupération.",
    "durationMinutes": 4
  },
  {
    "id": "m7-l1",
    "moduleId": "fundamental",
    "title": "Lire un compte de résultat",
    "shortDescription": "Chiffre d’affaires, marge et bénéfice : les trois lignes à comprendre.",
    "durationMinutes": 5
  },
  {
    "id": "m7-l2",
    "moduleId": "fundamental",
    "title": "La dette : un levier à double tranchant",
    "shortDescription": "Comprendre la dette nette, les intérêts et le risque de bilan.",
    "durationMinutes": 5
  },
  {
    "id": "m7-l3",
    "moduleId": "fundamental",
    "title": "Croissance, avantage concurrentiel et valorisation",
    "shortDescription": "Relier la qualité d’une entreprise au prix que l’on paie pour son action.",
    "durationMinutes": 5
  },
  {
    "id": "m7-l4",
    "moduleId": "fundamental",
    "title": "Atelier : calculer un PER et un BPA",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : calculer un PER et un BPA.",
    "durationMinutes": 4
  },
  {
    "id": "m7-l5",
    "moduleId": "fundamental",
    "title": "Atelier : calculer un rendement du dividende",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : calculer un rendement du dividende.",
    "durationMinutes": 4
  },
  {
    "id": "m8-l1",
    "moduleId": "patterns",
    "title": "Cassures et retests : reconnaître un vrai signal",
    "shortDescription": "Différencier une cassure confirmée d’un faux départ.",
    "durationMinutes": 5
  },
  {
    "id": "m8-l2",
    "moduleId": "patterns",
    "title": "Drapeaux et triangles : les figures de continuation",
    "shortDescription": "Repérer une pause avant la reprise de tendance et mesurer son objectif.",
    "durationMinutes": 5
  },
  {
    "id": "m8-l3",
    "moduleId": "patterns",
    "title": "Atelier : ratio risque/rendement sur une cassure",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : ratio risque/rendement sur une cassure.",
    "durationMinutes": 4
  },
  {
    "id": "m8-l4",
    "moduleId": "patterns",
    "title": "Atelier : espérance d’une stratégie de cassure",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance d’une stratégie de cassure.",
    "durationMinutes": 4
  },
  {
    "id": "m8-l5",
    "moduleId": "patterns",
    "title": "Atelier : faux signaux et récupération du capital",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : faux signaux et récupération du capital.",
    "durationMinutes": 4
  },
  {
    "id": "m9-l1",
    "moduleId": "indicators",
    "title": "Moyennes mobiles : suivre la tendance",
    "shortDescription": "Comprendre la moyenne mobile simple, son retard et ses croisements.",
    "durationMinutes": 5
  },
  {
    "id": "m9-l2",
    "moduleId": "indicators",
    "title": "RSI : jauger la dynamique sans automatisme",
    "shortDescription": "Comprendre le RSI, le surachat et la survente.",
    "durationMinutes": 5
  },
  {
    "id": "m9-l3",
    "moduleId": "indicators",
    "title": "Atelier : espérance et indicateurs de performance",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance et indicateurs de performance.",
    "durationMinutes": 4
  },
  {
    "id": "m9-l4",
    "moduleId": "indicators",
    "title": "Atelier : croissance d’un capital dans le temps",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : croissance d’un capital dans le temps.",
    "durationMinutes": 4
  },
  {
    "id": "m9-l5",
    "moduleId": "indicators",
    "title": "Atelier : résultat net, du signal à la sortie",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : résultat net, du signal à la sortie.",
    "durationMinutes": 4
  },
  {
    "id": "m10-l1",
    "moduleId": "risk-advanced",
    "title": "Corrélation et concentration",
    "shortDescription": "Comprendre pourquoi plusieurs positions peuvent être un seul et même risque.",
    "durationMinutes": 5
  },
  {
    "id": "m10-l2",
    "moduleId": "risk-advanced",
    "title": "Séries de pertes et risque de ruine",
    "shortDescription": "Pourquoi même une bonne stratégie subit des pertes consécutives.",
    "durationMinutes": 5
  },
  {
    "id": "m10-l3",
    "moduleId": "risk-advanced",
    "title": "Atelier : taille de position selon le risque",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : taille de position selon le risque.",
    "durationMinutes": 4
  },
  {
    "id": "m10-l4",
    "moduleId": "risk-advanced",
    "title": "Atelier : drawdown et récupération",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : drawdown et récupération.",
    "durationMinutes": 4
  },
  {
    "id": "m10-l5",
    "moduleId": "risk-advanced",
    "title": "Atelier : espérance dans une série de pertes",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance dans une série de pertes.",
    "durationMinutes": 4
  },
  {
    "id": "m11-l1",
    "moduleId": "orders",
    "title": "Ordres au marché, limites et stop",
    "shortDescription": "Choisir le bon type d’ordre selon l’objectif et le contrôle du prix.",
    "durationMinutes": 5
  },
  {
    "id": "m11-l2",
    "moduleId": "orders",
    "title": "Spread, glissement et liquidité",
    "shortDescription": "Comprendre le coût caché d’une exécution.",
    "durationMinutes": 5
  },
  {
    "id": "m11-l3",
    "moduleId": "orders",
    "title": "Atelier : frais d’exécution aller-retour",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : frais d’exécution aller-retour.",
    "durationMinutes": 4
  },
  {
    "id": "m11-l4",
    "moduleId": "orders",
    "title": "Atelier : résultat net après exécution",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : résultat net après exécution.",
    "durationMinutes": 4
  },
  {
    "id": "m11-l5",
    "moduleId": "orders",
    "title": "Atelier : taille de position et niveau de stop",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : taille de position et niveau de stop.",
    "durationMinutes": 4
  },
  {
    "id": "m12-l1",
    "moduleId": "strategies",
    "title": "Suivi de tendance : laisser courir les gains",
    "shortDescription": "Principe, force et faiblesse d’une stratégie qui suit la direction du marché.",
    "durationMinutes": 5
  },
  {
    "id": "m12-l2",
    "moduleId": "strategies",
    "title": "Retour à la moyenne et marchés en range",
    "shortDescription": "Comprendre les stratégies qui achètent bas et vendent haut dans une fourchette.",
    "durationMinutes": 5
  },
  {
    "id": "m12-l3",
    "moduleId": "strategies",
    "title": "Atelier : espérance d’une stratégie de tendance",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance d’une stratégie de tendance.",
    "durationMinutes": 4
  },
  {
    "id": "m12-l4",
    "moduleId": "strategies",
    "title": "Atelier : plan de trade et ratio risque/rendement",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : plan de trade et ratio risque/rendement.",
    "durationMinutes": 4
  },
  {
    "id": "m12-l5",
    "moduleId": "strategies",
    "title": "Atelier : renforcer ou non une position",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : renforcer ou non une position.",
    "durationMinutes": 4
  },
  {
    "id": "m13-l1",
    "moduleId": "stocks-deep",
    "title": "Résultats et attentes : pourquoi le cours baisse parfois sur une bonne nouvelle",
    "shortDescription": "Comprendre l’écart entre les résultats publiés et ce que le marché attendait.",
    "durationMinutes": 5
  },
  {
    "id": "m13-l2",
    "moduleId": "stocks-deep",
    "title": "Dividendes, rachats d’actions et création de valeur",
    "shortDescription": "Comment une entreprise rend l’argent à ses actionnaires, et ce que cela change.",
    "durationMinutes": 5
  },
  {
    "id": "m13-l3",
    "moduleId": "stocks-deep",
    "title": "Atelier : PER et bénéfice par action",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : PER et bénéfice par action.",
    "durationMinutes": 4
  },
  {
    "id": "m13-l4",
    "moduleId": "stocks-deep",
    "title": "Atelier : rendement d’un dividende",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : rendement d’un dividende.",
    "durationMinutes": 4
  },
  {
    "id": "m13-l5",
    "moduleId": "stocks-deep",
    "title": "Atelier : dividendes réinvestis et intérêts composés",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : dividendes réinvestis et intérêts composés.",
    "durationMinutes": 4
  },
  {
    "id": "m14-l1",
    "moduleId": "crypto-deep",
    "title": "Wallets, clés privées et garde des actifs",
    "shortDescription": "Qui contrôle vraiment vos cryptomonnaies ?",
    "durationMinutes": 5
  },
  {
    "id": "m14-l2",
    "moduleId": "crypto-deep",
    "title": "Stablecoins, staking et risques de plateforme",
    "shortDescription": "Comprendre les rendements « garantis » et les risques cachés des actifs numériques.",
    "durationMinutes": 5
  },
  {
    "id": "m14-l3",
    "moduleId": "crypto-deep",
    "title": "Atelier : convertir une position en dollars",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : convertir une position en dollars.",
    "durationMinutes": 4
  },
  {
    "id": "m14-l4",
    "moduleId": "crypto-deep",
    "title": "Atelier : volatilité crypto et récupération",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : volatilité crypto et récupération.",
    "durationMinutes": 4
  },
  {
    "id": "m14-l5",
    "moduleId": "crypto-deep",
    "title": "Atelier : renforcer une position et calculer le prix moyen",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : renforcer une position et calculer le prix moyen.",
    "durationMinutes": 4
  },
  {
    "id": "m15-l1",
    "moduleId": "forex-macro",
    "title": "Taux d’intérêt, inflation et devises",
    "shortDescription": "Comprendre pourquoi les banques centrales font bouger le Forex.",
    "durationMinutes": 5
  },
  {
    "id": "m15-l2",
    "moduleId": "forex-macro",
    "title": "Annonces économiques : lire le calendrier sans se brûler",
    "shortDescription": "Inflation, emploi et PIB : pourquoi la volatilité explose à certaines heures.",
    "durationMinutes": 5
  },
  {
    "id": "m15-l3",
    "moduleId": "forex-macro",
    "title": "Atelier : convertir un portefeuille multidevise",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : convertir un portefeuille multidevise.",
    "durationMinutes": 4
  },
  {
    "id": "m15-l4",
    "moduleId": "forex-macro",
    "title": "Atelier : intérêts composés sur plusieurs années",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : intérêts composés sur plusieurs années.",
    "durationMinutes": 4
  },
  {
    "id": "m15-l5",
    "moduleId": "forex-macro",
    "title": "Atelier : plan de trade avant une annonce",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : plan de trade avant une annonce.",
    "durationMinutes": 4
  },
  {
    "id": "m16-l1",
    "moduleId": "commodities-deep",
    "title": "Offre, demande et stocks : le cycle des matières premières",
    "shortDescription": "Comprendre ce qui fixe le prix du pétrole, de l’or ou du blé.",
    "durationMinutes": 5
  },
  {
    "id": "m16-l2",
    "moduleId": "commodities-deep",
    "title": "Contango, backwardation et coût du roll",
    "shortDescription": "Comprendre pourquoi un ETF pétrole ne suit pas exactement le prix au comptant.",
    "durationMinutes": 5
  },
  {
    "id": "m16-l3",
    "moduleId": "commodities-deep",
    "title": "Atelier : cycle des matières premières et drawdown",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : cycle des matières premières et drawdown.",
    "durationMinutes": 4
  },
  {
    "id": "m16-l4",
    "moduleId": "commodities-deep",
    "title": "Atelier : croissance composée d’un capital dans le temps",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : croissance composée d’un capital dans le temps.",
    "durationMinutes": 4
  },
  {
    "id": "m16-l5",
    "moduleId": "commodities-deep",
    "title": "Atelier : risque et rendement sur un future",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : risque et rendement sur un future.",
    "durationMinutes": 4
  },
  {
    "id": "m17-l1",
    "moduleId": "etf-passive",
    "title": "ETF : frais, réplication et suivi d’indice",
    "shortDescription": "Ce qui différencie deux ETF qui suivent le même indice.",
    "durationMinutes": 5
  },
  {
    "id": "m17-l2",
    "moduleId": "etf-passive",
    "title": "Diversification internationale et risque de change",
    "shortDescription": "Pourquoi un ETF monde réduit le risque spécifique mais pas le risque de marché.",
    "durationMinutes": 5
  },
  {
    "id": "m17-l3",
    "moduleId": "etf-passive",
    "title": "Atelier : frais d’ordre et seuil de rentabilité",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : frais d’ordre et seuil de rentabilité.",
    "durationMinutes": 4
  },
  {
    "id": "m17-l4",
    "moduleId": "etf-passive",
    "title": "Atelier : capitalisation composée sur le long terme",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : capitalisation composée sur le long terme.",
    "durationMinutes": 4
  },
  {
    "id": "m17-l5",
    "moduleId": "etf-passive",
    "title": "Atelier : performance convertie en euros",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : performance convertie en euros.",
    "durationMinutes": 4
  },
  {
    "id": "m18-l1",
    "moduleId": "stats-journal",
    "title": "Taux de réussite, gain moyen et perte moyenne",
    "shortDescription": "Lire les statistiques de son journal sans se focaliser sur un seul chiffre.",
    "durationMinutes": 5
  },
  {
    "id": "m18-l2",
    "moduleId": "stats-journal",
    "title": "Échantillon, biais et surinterprétation",
    "shortDescription": "Pourquoi quelques trades ne prouvent pas qu’une stratégie fonctionne.",
    "durationMinutes": 5
  },
  {
    "id": "m18-l3",
    "moduleId": "stats-journal",
    "title": "Atelier : espérance et statistiques du journal",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance et statistiques du journal.",
    "durationMinutes": 4
  },
  {
    "id": "m18-l4",
    "moduleId": "stats-journal",
    "title": "Atelier : résultat net enregistré par le journal",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : résultat net enregistré par le journal.",
    "durationMinutes": 4
  },
  {
    "id": "m18-l5",
    "moduleId": "stats-journal",
    "title": "Atelier : drawdown maximal d’une série",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : drawdown maximal d’une série.",
    "durationMinutes": 4
  },
  {
    "id": "m19-l1",
    "moduleId": "costs-tax",
    "title": "Les frais cachés qui rognent le rendement",
    "shortDescription": "Repérer tous les coûts : courtage, spread, gestion, change.",
    "durationMinutes": 5
  },
  {
    "id": "m19-l2",
    "moduleId": "costs-tax",
    "title": "Fiscalité des plus-values : les grands principes",
    "shortDescription": "Comprendre l’imposition sans se substituer à un professionnel.",
    "durationMinutes": 5
  },
  {
    "id": "m19-l3",
    "moduleId": "costs-tax",
    "title": "Atelier : frais réels d’une opération",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : frais réels d’une opération.",
    "durationMinutes": 4
  },
  {
    "id": "m19-l4",
    "moduleId": "costs-tax",
    "title": "Atelier : capitalisation composée d’un portefeuille",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : capitalisation composée d’un portefeuille.",
    "durationMinutes": 4
  },
  {
    "id": "m19-l5",
    "moduleId": "costs-tax",
    "title": "Atelier : résultat net et seuil de rentabilité",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : résultat net et seuil de rentabilité.",
    "durationMinutes": 4
  },
  {
    "id": "m20-l1",
    "moduleId": "algo",
    "title": "Automatiser des règles simples sans magie",
    "shortDescription": "Ce qu’un algorithme fait bien, et ce qu’il ne peut pas inventer.",
    "durationMinutes": 5
  },
  {
    "id": "m20-l2",
    "moduleId": "algo",
    "title": "Backtest et surapprentissage",
    "shortDescription": "Pourquoi une courbe parfaite dans le passé échoue souvent en réel.",
    "durationMinutes": 5
  },
  {
    "id": "m20-l3",
    "moduleId": "algo",
    "title": "Atelier : espérance d’une règle mécanique",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance d’une règle mécanique.",
    "durationMinutes": 4
  },
  {
    "id": "m20-l4",
    "moduleId": "algo",
    "title": "Atelier : coûts d’une stratégie fréquente",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : coûts d’une stratégie fréquente.",
    "durationMinutes": 4
  },
  {
    "id": "m20-l5",
    "moduleId": "algo",
    "title": "Atelier : drawdown d’une série automatique",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : drawdown d’une série automatique.",
    "durationMinutes": 4
  },
  {
    "id": "m21-l1",
    "moduleId": "security",
    "title": "Reconnaître les promesses de rendement garanti",
    "shortDescription": "Déceler les signaux d’alerte des systèmes frauduleux.",
    "durationMinutes": 5
  },
  {
    "id": "m21-l2",
    "moduleId": "security",
    "title": "Protéger ses comptes : 2FA, hameçonnage et clés",
    "shortDescription": "Les réflexes simples qui évitent de se faire voler ses accès.",
    "durationMinutes": 5
  },
  {
    "id": "m21-l3",
    "moduleId": "security",
    "title": "Atelier : taux composé et promesse de rendement",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : taux composé et promesse de rendement.",
    "durationMinutes": 4
  },
  {
    "id": "m21-l4",
    "moduleId": "security",
    "title": "Atelier : mesurer le risque d’une perte",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : mesurer le risque d’une perte.",
    "durationMinutes": 4
  },
  {
    "id": "m21-l5",
    "moduleId": "security",
    "title": "Atelier : frais cachés dans une offre « gratuite »",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : frais cachés dans une offre « gratuite ».",
    "durationMinutes": 4
  },
  {
    "id": "m22-l1",
    "moduleId": "case-studies",
    "title": "Étude de cas : anatomie d’une bulle spéculative",
    "shortDescription": "Reconnaître les phases d’une hausse déconnectée des fondamentaux.",
    "durationMinutes": 5
  },
  {
    "id": "m22-l2",
    "moduleId": "case-studies",
    "title": "Étude de cas : faillite d’une plateforme crypto",
    "shortDescription": "Le risque de contrepartie quand vos actifs sont détenus par un tiers.",
    "durationMinutes": 5
  },
  {
    "id": "m22-l3",
    "moduleId": "case-studies",
    "title": "Atelier : mesurer la chute d’un actif en bulle",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : mesurer la chute d’un actif en bulle.",
    "durationMinutes": 4
  },
  {
    "id": "m22-l4",
    "moduleId": "case-studies",
    "title": "Atelier : plan de sortie face à une euphorie",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : plan de sortie face à une euphorie.",
    "durationMinutes": 4
  },
  {
    "id": "m22-l5",
    "moduleId": "case-studies",
    "title": "Atelier : espérance dans un marché irrationnel",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance dans un marché irrationnel.",
    "durationMinutes": 4
  },
  {
    "id": "m23-l1",
    "moduleId": "math-trading",
    "title": "Pourcentages : gains et pertes ne s’additionnent pas",
    "shortDescription": "Pourquoi +50 % puis −50 % ne donne pas 0 %.",
    "durationMinutes": 5
  },
  {
    "id": "m23-l2",
    "moduleId": "math-trading",
    "title": "Probabilités : chaque trade reste indépendant",
    "shortDescription": "Pourquoi « après trois pertes, il doit forcément gagner » est faux.",
    "durationMinutes": 5
  },
  {
    "id": "m23-l3",
    "moduleId": "math-trading",
    "title": "Atelier : pourcentages et récupération",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : pourcentages et récupération.",
    "durationMinutes": 4
  },
  {
    "id": "m23-l4",
    "moduleId": "math-trading",
    "title": "Atelier : rendement composé",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : rendement composé.",
    "durationMinutes": 4
  },
  {
    "id": "m23-l5",
    "moduleId": "math-trading",
    "title": "Atelier : dimensionner sans martingale",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : dimensionner sans martingale.",
    "durationMinutes": 4
  },
  {
    "id": "m24-l1",
    "moduleId": "regulation-ethics",
    "title": "Abus de marché : délit d’initié et manipulation",
    "shortDescription": "Les pratiques interdites qui faussent l’intégrité des marchés.",
    "durationMinutes": 5
  },
  {
    "id": "m24-l2",
    "moduleId": "regulation-ethics",
    "title": "Influenceurs, conseils et conflits d’intérêts",
    "shortDescription": "Déceler les intérêts cachés derrière un conseil en ligne.",
    "durationMinutes": 5
  },
  {
    "id": "m24-l3",
    "moduleId": "regulation-ethics",
    "title": "Atelier : espérance d’une promesse de « signaux »",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : espérance d’une promesse de « signaux ».",
    "durationMinutes": 4
  },
  {
    "id": "m24-l4",
    "moduleId": "regulation-ethics",
    "title": "Atelier : coûts des conseils rémunérés",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : coûts des conseils rémunérés.",
    "durationMinutes": 4
  },
  {
    "id": "m24-l5",
    "moduleId": "regulation-ethics",
    "title": "Atelier : perte maximale d’un compte manipulé",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier : perte maximale d’un compte manipulé.",
    "durationMinutes": 4
  },
  {
    "id": "m25-l1",
    "moduleId": "review-1",
    "title": "Révision : actions, obligations, ETF et indices",
    "shortDescription": "Distinguer propriété, prêt, panier et mesure de marché.",
    "durationMinutes": 5
  },
  {
    "id": "m25-l2",
    "moduleId": "review-1",
    "title": "Révision : ordres, frais et exécution",
    "shortDescription": "Choisir le bon ordre et intégrer tous les coûts.",
    "durationMinutes": 5
  },
  {
    "id": "m25-l3",
    "moduleId": "review-1",
    "title": "Atelier de révision : taille de position",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : taille de position.",
    "durationMinutes": 4
  },
  {
    "id": "m25-l4",
    "moduleId": "review-1",
    "title": "Atelier de révision : frais d’un aller-retour",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : frais d’un aller-retour.",
    "durationMinutes": 4
  },
  {
    "id": "m25-l5",
    "moduleId": "review-1",
    "title": "Atelier de révision : résultat net",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : résultat net.",
    "durationMinutes": 4
  },
  {
    "id": "m26-l1",
    "moduleId": "review-2",
    "title": "Révision : chandeliers, tendances et figures",
    "shortDescription": "Relire les bases du graphique sans se perdre dans les détails.",
    "durationMinutes": 5
  },
  {
    "id": "m26-l2",
    "moduleId": "review-2",
    "title": "Révision : stop-loss, taille de position et ratio",
    "shortDescription": "Appliquer les trois calculs qui protègent le capital.",
    "durationMinutes": 5
  },
  {
    "id": "m26-l3",
    "moduleId": "review-2",
    "title": "Atelier de révision : ratio risque/rendement",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : ratio risque/rendement.",
    "durationMinutes": 4
  },
  {
    "id": "m26-l4",
    "moduleId": "review-2",
    "title": "Atelier de révision : drawdown",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : drawdown.",
    "durationMinutes": 4
  },
  {
    "id": "m26-l5",
    "moduleId": "review-2",
    "title": "Atelier de révision : dimensionnement",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : dimensionnement.",
    "durationMinutes": 4
  },
  {
    "id": "m27-l1",
    "moduleId": "review-3",
    "title": "Révision : biais émotionnels et discipline",
    "shortDescription": "Reconnaître FOMO, vengeance et mauvaise évaluation du hasard.",
    "durationMinutes": 5
  },
  {
    "id": "m27-l2",
    "moduleId": "review-3",
    "title": "Révision : suivi de tendance et retour à la moyenne",
    "shortDescription": "Adapter la stratégie au régime du marché.",
    "durationMinutes": 5
  },
  {
    "id": "m27-l3",
    "moduleId": "review-3",
    "title": "Atelier de révision : espérance",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : espérance.",
    "durationMinutes": 4
  },
  {
    "id": "m27-l4",
    "moduleId": "review-3",
    "title": "Atelier de révision : prix moyen",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : prix moyen.",
    "durationMinutes": 4
  },
  {
    "id": "m27-l5",
    "moduleId": "review-3",
    "title": "Atelier de révision : investissement programmé",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : investissement programmé.",
    "durationMinutes": 4
  },
  {
    "id": "m28-l1",
    "moduleId": "review-4",
    "title": "Révision : valorisation, dette et dividendes",
    "shortDescription": "Relier bénéfices, prix, endettement et rendement pour l’actionnaire.",
    "durationMinutes": 5
  },
  {
    "id": "m28-l2",
    "moduleId": "review-4",
    "title": "Révision : crypto, devises et matières premières",
    "shortDescription": "Relier clés privées, taux d’intérêt, change et contrats à terme.",
    "durationMinutes": 5
  },
  {
    "id": "m28-l3",
    "moduleId": "review-4",
    "title": "Atelier de révision : PER et BPA",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : PER et BPA.",
    "durationMinutes": 4
  },
  {
    "id": "m28-l4",
    "moduleId": "review-4",
    "title": "Atelier de révision : conversion de devise",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : conversion de devise.",
    "durationMinutes": 4
  },
  {
    "id": "m28-l5",
    "moduleId": "review-4",
    "title": "Atelier de révision : rendement du dividende",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : rendement du dividende.",
    "durationMinutes": 4
  },
  {
    "id": "m29-l1",
    "moduleId": "review-5",
    "title": "Révision : frais, fiscalité et rendement net",
    "shortDescription": "Ce qui reste vraiment dans votre poche.",
    "durationMinutes": 5
  },
  {
    "id": "m29-l2",
    "moduleId": "review-5",
    "title": "Révision : sécurité, arnaques et réglementation",
    "shortDescription": "Les réflexes qui protègent votre argent et vos comptes.",
    "durationMinutes": 5
  },
  {
    "id": "m29-l3",
    "moduleId": "review-5",
    "title": "Atelier de révision : frais et rendement net",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : frais et rendement net.",
    "durationMinutes": 4
  },
  {
    "id": "m29-l4",
    "moduleId": "review-5",
    "title": "Atelier de révision : espérance et prise de décision",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : espérance et prise de décision.",
    "durationMinutes": 4
  },
  {
    "id": "m29-l5",
    "moduleId": "review-5",
    "title": "Atelier de révision : drawdown et risque de ruine",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Atelier de révision : drawdown et risque de ruine.",
    "durationMinutes": 4
  },
  {
    "id": "m30-l1",
    "moduleId": "mastery",
    "title": "Construire son plan de trading complet",
    "shortDescription": "Assembler entrée, sortie, risque, contexte et routine dans une fiche unique.",
    "durationMinutes": 5
  },
  {
    "id": "m30-l2",
    "moduleId": "mastery",
    "title": "Après le parcours : routine, série et progression continue",
    "shortDescription": "Transformer les 150 leçons en habitudes durables.",
    "durationMinutes": 5
  },
  {
    "id": "m30-l3",
    "moduleId": "mastery",
    "title": "Défi final : plan d’investissement programmé",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Défi final : plan d’investissement programmé.",
    "durationMinutes": 4
  },
  {
    "id": "m30-l4",
    "moduleId": "mastery",
    "title": "Défi final : dimensionner une position",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Défi final : dimensionner une position.",
    "durationMinutes": 4
  },
  {
    "id": "m30-l5",
    "moduleId": "mastery",
    "title": "Défi final : espérance de la stratégie",
    "shortDescription": "Atelier chiffré pour mettre en pratique : Défi final : espérance de la stratégie.",
    "durationMinutes": 4
  }
];

export const LESSON_IDS_BY_MODULE: Record<string, string[]> = {
  "markets": [
    "m1-l1",
    "m1-l2",
    "m1-l3",
    "m1-l4",
    "m1-l5"
  ],
  "basics": [
    "m2-l1",
    "m2-l2",
    "m2-l3",
    "m2-l4",
    "m2-l5"
  ],
  "charts": [
    "m3-l1",
    "m3-l2",
    "m3-l3",
    "m3-l4",
    "m3-l5"
  ],
  "risk": [
    "m4-l1",
    "m4-l2",
    "m4-l3",
    "m4-l4",
    "m4-l5",
    "m4-l6"
  ],
  "practice": [
    "m5-l1",
    "m5-l2",
    "m5-l3",
    "m5-l4"
  ],
  "psychology": [
    "m6-l1",
    "m6-l2",
    "m6-l3",
    "m6-l4",
    "m6-l5"
  ],
  "fundamental": [
    "m7-l1",
    "m7-l2",
    "m7-l3",
    "m7-l4",
    "m7-l5"
  ],
  "patterns": [
    "m8-l1",
    "m8-l2",
    "m8-l3",
    "m8-l4",
    "m8-l5"
  ],
  "indicators": [
    "m9-l1",
    "m9-l2",
    "m9-l3",
    "m9-l4",
    "m9-l5"
  ],
  "risk-advanced": [
    "m10-l1",
    "m10-l2",
    "m10-l3",
    "m10-l4",
    "m10-l5"
  ],
  "orders": [
    "m11-l1",
    "m11-l2",
    "m11-l3",
    "m11-l4",
    "m11-l5"
  ],
  "strategies": [
    "m12-l1",
    "m12-l2",
    "m12-l3",
    "m12-l4",
    "m12-l5"
  ],
  "stocks-deep": [
    "m13-l1",
    "m13-l2",
    "m13-l3",
    "m13-l4",
    "m13-l5"
  ],
  "crypto-deep": [
    "m14-l1",
    "m14-l2",
    "m14-l3",
    "m14-l4",
    "m14-l5"
  ],
  "forex-macro": [
    "m15-l1",
    "m15-l2",
    "m15-l3",
    "m15-l4",
    "m15-l5"
  ],
  "commodities-deep": [
    "m16-l1",
    "m16-l2",
    "m16-l3",
    "m16-l4",
    "m16-l5"
  ],
  "etf-passive": [
    "m17-l1",
    "m17-l2",
    "m17-l3",
    "m17-l4",
    "m17-l5"
  ],
  "stats-journal": [
    "m18-l1",
    "m18-l2",
    "m18-l3",
    "m18-l4",
    "m18-l5"
  ],
  "costs-tax": [
    "m19-l1",
    "m19-l2",
    "m19-l3",
    "m19-l4",
    "m19-l5"
  ],
  "algo": [
    "m20-l1",
    "m20-l2",
    "m20-l3",
    "m20-l4",
    "m20-l5"
  ],
  "security": [
    "m21-l1",
    "m21-l2",
    "m21-l3",
    "m21-l4",
    "m21-l5"
  ],
  "case-studies": [
    "m22-l1",
    "m22-l2",
    "m22-l3",
    "m22-l4",
    "m22-l5"
  ],
  "math-trading": [
    "m23-l1",
    "m23-l2",
    "m23-l3",
    "m23-l4",
    "m23-l5"
  ],
  "regulation-ethics": [
    "m24-l1",
    "m24-l2",
    "m24-l3",
    "m24-l4",
    "m24-l5"
  ],
  "review-1": [
    "m25-l1",
    "m25-l2",
    "m25-l3",
    "m25-l4",
    "m25-l5"
  ],
  "review-2": [
    "m26-l1",
    "m26-l2",
    "m26-l3",
    "m26-l4",
    "m26-l5"
  ],
  "review-3": [
    "m27-l1",
    "m27-l2",
    "m27-l3",
    "m27-l4",
    "m27-l5"
  ],
  "review-4": [
    "m28-l1",
    "m28-l2",
    "m28-l3",
    "m28-l4",
    "m28-l5"
  ],
  "review-5": [
    "m29-l1",
    "m29-l2",
    "m29-l3",
    "m29-l4",
    "m29-l5"
  ],
  "mastery": [
    "m30-l1",
    "m30-l2",
    "m30-l3",
    "m30-l4",
    "m30-l5"
  ]
};

export const TOTAL_LESSONS = LESSONS_META.length;

/** Leçons générées disponibles d'emblée dans l'entraînement illimité (sans plafond). */
export const INFINITE_LESSON_COUNT = 1000;

/** Total minimal de leçons accessibles : parcours guidé + entraînement illimité. */
export const TOTAL_AVAILABLE_LESSONS = TOTAL_LESSONS + INFINITE_LESSON_COUNT;

export function getModuleLessonsMeta(moduleId: string): LessonMeta[] {
  return LESSONS_META.filter((lesson) => lesson.moduleId === moduleId);
}

const moduleLessons = (moduleId: string) => LESSON_IDS_BY_MODULE[moduleId] ?? [];
const moduleDone = (completed: string[], moduleId: string) => {
  const ids = moduleLessons(moduleId);
  return ids.length > 0 && ids.every((id) => completed.includes(id));
};

export const COURSE_BADGES: BadgeDefinition[] = [
  {
    id: "first-steps",
    title: "Premiers pas",
    description: "Terminer une première leçon.",
    icon: "seedling",
    earned: (completed) => completed.length >= 1,
  },
  {
    id: "market-explorer",
    title: "Explorateur des marchés",
    description: "Terminer le module Comprendre les marchés.",
    icon: "compass",
    earned: (completed) => moduleDone(completed, "markets"),
  },
  {
    id: "order-master",
    title: "Les ordres compris",
    description: "Terminer le module Les bases du trading.",
    icon: "scales",
    earned: (completed) => moduleDone(completed, "basics"),
  },
  {
    id: "chart-reader",
    title: "Lecteur de graphiques",
    description: "Terminer le module Comprendre les graphiques.",
    icon: "candles",
    earned: (completed) => moduleDone(completed, "charts"),
  },
  {
    id: "risk-keeper",
    title: "Gestionnaire prudent",
    description: "Terminer le module Gestion du risque.",
    icon: "shield",
    earned: (completed) => moduleDone(completed, "risk"),
  },
  {
    id: "practitioner",
    title: "Praticien",
    description: "Terminer le module Pratique.",
    icon: "scales",
    earned: (completed) => moduleDone(completed, "practice"),
  },
  {
    id: "clear-mind",
    title: "Sang-froid",
    description: "Terminer le module Psychologie du trader.",
    icon: "shield",
    earned: (completed) => moduleDone(completed, "psychology"),
  },
  {
    id: "analyst",
    title: "Analyste fondamental",
    description: "Terminer le module Analyse fondamentale.",
    icon: "compass",
    earned: (completed) => moduleDone(completed, "fundamental"),
  },
  {
    id: "pattern-reader",
    title: "Lecteur de figures",
    description: "Terminer le module Figures chartistes.",
    icon: "candles",
    earned: (completed) => moduleDone(completed, "patterns"),
  },
  {
    id: "indicator-tech",
    title: "Technicien",
    description: "Terminer le module Indicateurs techniques.",
    icon: "candles",
    earned: (completed) => moduleDone(completed, "indicators"),
  },
  {
    id: "capital-guardian",
    title: "Gardien du capital",
    description: "Terminer le module Risque avancé.",
    icon: "shield",
    earned: (completed) => moduleDone(completed, "risk-advanced"),
  },
  {
    id: "strategist",
    title: "Stratège",
    description: "Terminer le module Stratégies de trading.",
    icon: "scales",
    earned: (completed) => moduleDone(completed, "strategies"),
  },
  {
    id: "crypto-explorer",
    title: "Explorateur crypto",
    description: "Terminer le module Crypto et DeFi.",
    icon: "compass",
    earned: (completed) => moduleDone(completed, "crypto-deep"),
  },
  {
    id: "passive-investor",
    title: "Investisseur passif",
    description: "Terminer le module ETF et gestion passive.",
    icon: "seedling",
    earned: (completed) => moduleDone(completed, "etf-passive"),
  },
  {
    id: "vigilant",
    title: "Vigilant",
    description: "Terminer le module Sécurité et arnaques.",
    icon: "shield",
    earned: (completed) => moduleDone(completed, "security"),
  },
  {
    id: "foundations",
    title: "Fondations",
    description: "Terminer 25 leçons.",
    icon: "seedling",
    earned: (completed) => completed.length >= 25,
  },
  {
    id: "technician-50",
    title: "Technicien confirmé",
    description: "Terminer 50 leçons.",
    icon: "candles",
    earned: (completed) => completed.length >= 50,
  },
  {
    id: "strategist-75",
    title: "Stratège aguerri",
    description: "Terminer 75 leçons.",
    icon: "compass",
    earned: (completed) => completed.length >= 75,
  },
  {
    id: "veteran-100",
    title: "Vétéran des marchés",
    description: "Terminer 100 leçons.",
    icon: "shield",
    earned: (completed) => completed.length >= 100,
  },
  {
    id: "graduate",
    title: "Parcours terminé",
    description: "Terminer les 150 leçons du parcours complet.",
    icon: "trophy",
    earned: (completed) => LESSONS_META.every((lesson) => completed.includes(lesson.id)),
  },
];
