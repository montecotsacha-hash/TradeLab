import type { CoachKnowledgeEntry } from './knowledgeCore';

export const PLATFORM_ENTRIES: CoachKnowledgeEntry[] = [
  {
    id: 'journal-trading',
    title: 'Le journal de trading',
    lessonId: 'm5-l4',
    phrases: [
      'journal de trading',
      'journal de bord',
      'tenir un journal',
      'analyser mon journal',
      'journal',
      'discipline',
      'note de journal',
      'annotations',
    ],
    keywords: ['journal', 'discipline', 'note', 'notes', 'annotation', 'annotations', 'suivi'],
    simple:
      "En simple : le journal sert à écrire pourquoi vous avez agi, ce que vous attendiez et ce que vous avez appris. C'est un outil de progrès, pas une obligation.",
    facts: [
      "Un journal de trading consigne le raisonnement, l'hypothèse, l'objectif, le risque identifié et le niveau de confiance avant l'opération.",
      "Après l'opération, y noter ce qui a été appris permet de distinguer une bonne décision d'un bon résultat : une décision correcte peut perdre.",
      "Un journal utile reste simple : quelques lignes écrites avant et après l'opération suffisent souvent.",
      "Les statistiques tirées d'un journal (taux de réussite, gain moyen, perte moyenne, résultat cumulé) décrivent le passé et ne garantissent pas l'avenir.",
    ],
    example:
      "Avant d'acheter, notez : « J'achète car le prix rebondit sur un support avec du volume ; stop sous le support ; objectif à la résistance. » Après la sortie, ajoutez : « Le stop était trop serré pour la volatilité du jour. »",
    uncertainties: [
      "Un journal ne rend pas rentable à lui seul : il aide à observer ses erreurs, à condition d'être relu honnêtement.",
      "Un échantillon de quelques opérations est trop petit pour conclure quoi que ce soit sur une méthode.",
    ],
    followUps: ["Qu'est-ce que le taux de réussite ?", "Comment gérer le risque ?", "Quels sont les frais de courtage ?"],
    termIds: ['discipline', 'resultat-realise', 'taux-de-reussite', 'scenario'],
  },
  {
    id: 'taux-reussite',
    title: 'Taux de réussite et rentabilité',
    lessonId: 'm5-l3',
    phrases: [
      'taux de reussite',
      'pourcentage d operations gagnantes',
      'taux de reussite garantit',
      'gagner souvent',
      'winrate',
      'win rate',
      'ratio gain perte',
    ],
    keywords: ['reussite', 'gagnantes', 'perdantes', 'winrate', 'statistiques', 'pourcentage'],
    simple:
      "En simple : gagner souvent ne veut pas dire gagner de l'argent. Quelques grosses pertes peuvent effacer beaucoup de petits gains.",
    facts: [
      "Le taux de réussite est la proportion d'opérations clôturées dont le résultat réalisé est positif.",
      "La rentabilité dépend aussi de la taille moyenne des gains par rapport à celle des pertes et du nombre d'opérations.",
      "Un taux de réussite élevé avec de rares pertes très importantes peut aboutir à une perte globale.",
      "À l'inverse, un taux de réussite faible peut être rentable si les gains sont nettement plus grands que les pertes, mais cela s'accompagne de séries de pertes difficiles à vivre.",
    ],
    example:
      "Neuf gains de 10 € (90 €) et une perte de 100 € donnent un taux de réussite de 90 % pour un résultat net de −10 €, hors frais.",
    uncertainties: [
      "Un historique court ne permet pas de savoir si un taux de réussite se maintiendra.",
      "Aucun taux de réussite passé ne garantit la rentabilité future.",
    ],
    followUps: ["Qu'est-ce que le ratio risque/rendement ?", 'Comment analyser mon journal ?', 'Comment calculer mon résultat ?'],
    termIds: ['taux-de-reussite', 'ratio-risque-rendement', 'resultat-realise', 'resultat-net'],
  },
  {
    id: 'fomo-discipline',
    title: 'FOMO, émotions et discipline',
    lessonId: 'm5-l2',
    phrases: [
      'fomo',
      'peur de manquer',
      'psychologie',
      'emotions',
      'discipline',
      'trade impulsif',
      'achat impulsif',
      'comment gerer mes emotions',
      'revenge trading',
    ],
    keywords: ['fomo', 'emotion', 'emotions', 'impulsif', 'discipline', 'peur', 'colere'],
    simple:
      "En simple : la peur de manquer une hausse ou l'envie de se refaire après une perte poussent à agir trop vite. Un plan écrit avant d'agir aide à garder le contrôle.",
    facts: [
      "Le FOMO (fear of missing out) est la peur de manquer une opportunité. Il pousse souvent à acheter après une forte hausse, sans scénario ni stop-loss.",
      "Le « revenge trading » consiste à multiplier les opérations pour récupérer une perte immédiatement. Il augmente généralement le risque et les frais.",
      "Une décision prise à l'avance (entrée, stop, objectif, taille) réduit l'influence des émotions au moment où le prix bouge.",
      "Une perte respectant le plan n'est pas un échec : c'est le coût prévu de l'incertitude.",
    ],
    example:
      "Un actif bondit de 18 % en une séance. Acheter immédiatement « pour ne pas rater » sans plan, c'est du FOMO. Fixer un scénario et attendre un niveau avec un risque défini est une alternative plus disciplinée.",
    steps: [
      "Écrire son scénario et son risque maximal avant d'ouvrir la plateforme.",
      "Faire une pause après une perte avant toute nouvelle décision.",
      "Relire son journal pour repérer les schémas d'impulsivité.",
      "Accepter de ne pas prendre une opération : ne rien faire est une décision.",
    ],
    uncertainties: [
      "Connaître ses biais ne les fait pas disparaître : ils peuvent revenir sous stress.",
      "Les émotions ne sont pas mauvaises en soi, mais elles ne remplacent pas une méthode.",
    ],
    followUps: ["Comment analyser une situation après une forte hausse ?", "Comment tenir un journal ?", "Comment gérer le risque ?"],
    termIds: ['fomo', 'discipline', 'scenario', 'invalidation'],
  },
  {
    id: 'application-tradelab',
    title: 'Le fonctionnement de TradeLab',
    lessonId: 'm1-l1',
    phrases: [
      'comment fonctionne tradelab',
      'fonctionnement de tradelab',
      'tradelab',
      'application tradelab',
      'comment utiliser tradelab',
      'a quoi sert tradelab',
      'que peut on faire dans tradelab',
    ],
    keywords: ['tradelab', 'application', 'navigation', 'onglets', 'interface'],
    simple:
      "En simple : TradeLab est une application pédagogique pour découvrir les marchés, suivre des actifs et apprendre grâce à des leçons et un coach local. Aucune transaction réelle n'est possible.",
    facts: [
      "TradeLab regroupe trois onglets : Accueil, Marchés et Academy. TradeCoach est accessible depuis Academy.",
      "Les Marchés permettent de consulter les cours, les variations et les fiches de 5 classes d'actifs, et d'ajouter des actifs à ses favoris.",
      "La progression Academy, les favoris, les préférences et la conversation avec TradeCoach restent sur l'appareil dans IndexedDB. L'export et l'import JSON permettent de sauvegarder ou transférer ces données.",
      "TradeLab ne demande aucun compte bancaire, aucun identifiant de courtier et ne constitue pas un conseil financier.",
    ],
    example:
      "Sur l'accueil, vous retrouvez votre watchlist, votre progression et des raccourcis vers les marchés, les leçons et TradeCoach.",
    uncertainties: [
      "TradeLab ne passe aucun ordre réel et ne fournit ni signal d'achat ou de vente ni prédiction de cours.",
      "Le délai des cotations dépend du fournisseur de données de marché.",
    ],
    followUps: ["Comment sont affichées les données de marché ?", "Comment fonctionne TradeCoach ?", "Comment calculer la taille d'une position ?"],
    termIds: ['liquidite'],
  },
  {
    id: 'donnees-marche',
    title: 'Sources et fraîcheur des cotations',
    lessonId: 'm1-l1',
    phrases: [
      'source des donnees',
      'fiabilite des donnees',
      'api de marche',
      'temps reel ou differe',
      'donnees de marche',
      'cotation indisponible',
      'cotation perimee',
      'actualiser les cours',
      'cours en direct',
    ],
    keywords: ['cotation', 'cotations', 'source', 'api', 'differe', 'marche', 'fraicheur'],
    simple:
      "En simple : TradeLab affiche les cours fournis par une source de marché réelle. Si la source ne répond pas, l'application affiche « Indisponible » plutôt que d'inventer un cours.",
    facts: [
      "Chaque cotation porte un prix, une devise, une source, une heure de collecte, un mode (temps réel ou différé) et un état de fraîcheur.",
      "Les cotations passent par le proxy de marché du serveur (Yahoo Finance par défaut, Twelve Data si une clé est configurée). Sans proxy, l'application tente un accès public direct.",
      "Si un actif n'est pas couvert par le fournisseur ou si la donnée est trop ancienne, TradeLab affiche « Indisponible » ou « Périmé » au lieu d'inventer un cours.",
      "La clé d'un fournisseur payant reste côté serveur et n'est jamais exposée au navigateur.",
    ],
    example:
      "Une cotation différée signale simplement que le fournisseur transmet le prix avec un délai ; la fiche de l'actif indique la source et l'heure de mise à jour.",
    uncertainties: [
      "Même avec un fournisseur réel, une cotation peut être différée de plusieurs minutes selon l'offre et le marché.",
      "Une panne réseau ou du fournisseur peut rendre les cours momentanément indisponibles.",
    ],
    followUps: ["Comment fonctionne TradeLab ?", "Qu'est-ce que la volatilité ?", "Comment lire les chandeliers japonais ?"],
    termIds: ['liquidite'],
  },
];
