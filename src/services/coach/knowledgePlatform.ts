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
      "Dans TradeLab, chaque opération simulée possède une fiche de journal modifiable, avec commentaires et capture d'écran facultative. L'historique financier reste en lecture seule pour rester traçable.",
      "Les statistiques du journal (taux de réussite, gain moyen, perte moyenne, résultat cumulé) décrivent le passé et ne garantissent pas l'avenir.",
    ],
    example:
      "Avant d'acheter, notez : « J'achète car le prix rebondit sur un support avec du volume ; stop sous le support ; objectif à la résistance. » Après la sortie, ajoutez : « Le stop était trop serré pour la volatilité du jour. »",
    uncertainties: [
      "Un journal ne rend pas rentable à lui seul : il aide à observer ses erreurs, à condition d'être relu honnêtement.",
      "Un échantillon de quelques opérations est trop petit pour conclure quoi que ce soit sur une méthode.",
    ],
    followUps: ["Pourquoi mon opération est perdante ?", "Qu'est-ce que le taux de réussite ?", "Comment gérer le risque ?"],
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
    followUps: ["Qu'est-ce que le ratio risque/rendement ?", 'Comment analyser mon journal ?', "Pourquoi mon opération est perdante ?"],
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
      "En simple : la peur de manquer une hausse ou l'envie de se refaire après une perte poussent à agir trop vite. Un plan écrit avant l'opération aide à garder le contrôle.",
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
    followUps: ["Comment analyser une situation après une forte hausse ?", "Comment tenir un journal ?", "Pourquoi mon opération est perdante ?"],
    termIds: ['fomo', 'discipline', 'scenario', 'invalidation'],
  },
  {
    id: 'simulation-tradelab',
    title: 'Le fonctionnement de TradeLab',
    lessonId: 'm2-l1',
    phrases: [
      'comment fonctionne tradelab',
      'fonctionnement de tradelab',
      'tradelab',
      'simulateur',
      'comment simuler',
      'comment utiliser le simulateur',
      'capital virtuel',
      'argent fictif',
      'portefeuille virtuel',
    ],
    keywords: ['tradelab', 'simulateur', 'simulation', 'virtuel', 'fictif', 'portefeuille'],
    simple:
      "En simple : TradeLab est une application pour apprendre et s'entraîner avec de l'argent fictif. Aucune opération réelle n'est possible.",
    facts: [
      "TradeLab regroupe cinq espaces : Home, Markets, Simulator, Journal et Academy, avec TradeCoach dans Academy.",
      "Le simulateur v1 accepte uniquement les positions longues au comptant sur les actions, ETF et cryptomonnaies compatibles.",
      "Chaque opération applique 0,10 % de frais simulés et convertit les montants dans la devise du portefeuille.",
      "Les données personnelles restent sur l'appareil dans IndexedDB. L'export et l'import JSON permettent de sauvegarder ou transférer ses données.",
      "Tout est fictif : TradeLab ne demande aucun compte bancaire, aucun identifiant de courtier et ne constitue pas un conseil financier.",
    ],
    example:
      "Avec un portefeuille fictif de 10 000 €, vous achetez 0,01 Bitcoin. Le solde, la position, les frais et le résultat apparaissent dans le simulateur et dans le journal, sans aucune transaction réelle.",
    uncertainties: [
      "Les résultats simulés ne préjugent pas des résultats réels : le glissement, la liquidité et la psychologie diffèrent.",
      "Le Forex, les indices et les matières premières sont suivis mais pas simulés à l'achat/vente dans cette version.",
    ],
    followUps: ["Que sont les données simulées ?", "Quels actifs sont simulables ?", "Comment calculer la taille de ma position ?"],
    termIds: ['position-longue', 'position-au-comptant', 'frais-simules', 'conversion-de-devise'],
  },
  {
    id: 'donnees-simulees',
    title: 'Données simulées et fiabilité des cotations',
    lessonId: 'm1-l1',
    phrases: [
      'donnees simulees',
      'donnees de demonstration',
      'mode demonstration',
      'cotation simulee',
      'cotations simulees',
      'source des donnees',
      'fiabilite des donnees',
      'api de marche',
      'temps reel ou differe',
      'pourquoi donnees simulees',
    ],
    keywords: ['simulees', 'simulation', 'demonstration', 'cotation', 'cotations', 'source', 'api', 'differe'],
    simple:
      "En simple : quand TradeLab n'a pas de fournisseur de marché configuré, il utilise des données simulées. Elles sont toujours signalées « DONNÉES SIMULÉES » pour ne jamais les confondre avec de vrais cours.",
    facts: [
      "Chaque cotation porte un prix, une devise, une source, une heure de collecte, un mode (temps réel, différé ou simulé) et un état de fraîcheur.",
      "Sans serveur de marché configuré, TradeLab fonctionne en mode démonstration : les cotations et historiques sont générés localement et portent la mention « DONNÉES SIMULÉES ».",
      "Avec un proxy serveur et une clé Twelve Data côté serveur, les cotations réelles peuvent être affichées. La clé n'est jamais exposée au navigateur.",
      "Si un actif n'est pas couvert par le fournisseur ou si la donnée est trop ancienne, TradeLab affiche « Indisponible » ou « Périmé » au lieu d'inventer un cours.",
      "Une opération simulée est bloquée si la cotation est trop ancienne.",
    ],
    example:
      "Le bandeau « DONNÉES SIMULÉES » reste visible en permanence en mode démonstration, et chaque fiche précise la source et l'heure de la cotation.",
    uncertainties: [
      "Les données de démonstration ne reflètent aucun marché réel : elles servent uniquement à s'entraîner à l'interface et aux calculs.",
      "Même avec un fournisseur réel, une cotation peut être différée de plusieurs minutes selon l'offre et le marché.",
    ],
    followUps: ["Comment fonctionne le simulateur ?", "Comment est valorisé mon portefeuille ?", "Qu'est-ce que la volatilité ?"],
    termIds: ['frais-simules', 'conversion-de-devise', 'liquidite'],
  },
];
