import type { Lesson } from '../../types';

export const MODULE_5_LESSONS: Lesson[] = [
  {
    id: 'm5-l1',
    moduleId: 'practice',
    title: 'Exercice : calculer une taille de position',
    shortDescription: "Mettre en pratique la formule de risque avec un cas chiffré complet.",
    durationMinutes: 6,
    intro:
      "Cet exercice reprend les briques du module Risque : capital, pourcentage risqué, distance au stop-loss. Prenez le temps de refaire le calcul vous-même avant de vérifier la réponse.",
    sections: [
      {
        title: "Méthode à appliquer",
        body: [
          "Pour calculer une taille de position, procédez toujours dans le même ordre : montant risqué en euros, risque par action (ou par unité), division, puis arrondi prudent vers le bas.",
          "Vérifiez aussi que le coût total de l'achat, frais inclus, reste inférieur au solde disponible. Une taille de position correcte au regard du risque peut être impossible à financer si le capital est trop petit.",
        ],
        illustration: "position-size",
        illustrationCaption: "Risque en euros ÷ risque par unité = quantité indicative, à arrondir vers le bas.",
      },
      {
        title: "Le piège du stop trop serré",
        body: [
          "Plus le stop-loss est proche, plus la quantité autorisée par la formule est grande. Un stop très serré peut donc conduire à une position étonnamment grosse, très sensible au moindre mouvement de prix et aux frais.",
          "La formule borne la perte si le stop est exécuté exactement à son niveau. Elle ne protège pas contre un gap, un glissement ou un stop touché par la volatilité. Prévoyez toujours une marge.",
        ],
        bullets: [
          "Toujours calculer le risque en euros avant la quantité.",
          "Diviser par la distance au stop, pas par le prix d'entrée.",
          "Vérifier le financement et arrondir vers le bas.",
        ],
      },
    ],
    example: {
      title: "Exemple guidé : 10 000 €, risque 1 %",
      body: [
        "Capital : 10 000 €. Risque : 1 %, soit 100 €. Entrée : 50 €. Stop-loss : 48 €. Distance au stop : 2 € par action.",
        "Quantité maximale = 100 ÷ 2 = 50 actions. Le montant brut serait de 50 × 50 = 2 500 €, auquel s'ajoutent 2,50 € de frais simulés à 0,10 %, soit 2 502,50 €. C'est finançable avec 10 000 € de capital.",
      ],
      takeaway: "Une position de 2 500 € peut être cohérente avec un risque de seulement 100 € si le stop est proche.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Capital 10 000 €, risque 1 %. Entrée 50 €, stop-loss 48 €. Quelle quantité maximale d'actions ?",
      unit: 'actions',
      answer: 50,
      tolerance: 0,
      hint: "Risque en euros = 10 000 × 1 % = 100 €. Distance au stop = 50 − 48 = 2 €.",
      explanation: "100 ÷ 2 = 50 actions. La perte théorique au stop serait de 50 × 2 = 100 €, hors frais et glissement.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Quel est l'ordre correct des étapes ?",
        options: [
          { id: 'a', label: 'Risque en euros → distance au stop → division → arrondi' },
          { id: 'b', label: 'Prix d’entrée → capital → soustraction → multiplication' },
          { id: 'c', label: 'Quantité souhaitée → risque → capital' },
        ],
        correctOptionId: 'a',
        explanation: "On part du risque accepté, on le divise par le risque par unité, puis on arrondit.",
      },
      {
        id: 'q2',
        question: "Avec 10 000 € et 1 % de risque, combien d'euros peut-on perdre au maximum sur l'opération ?",
        options: [
          { id: 'a', label: '100 €' },
          { id: 'b', label: '1 000 €' },
          { id: 'c', label: '10 €' },
        ],
        correctOptionId: 'a',
        explanation: "1 % de 10 000 € = 100 €.",
      },
      {
        id: 'q3',
        question: "Pourquoi une position issue de la formule peut-elle malgré tout être risquée ?",
        options: [
          { id: 'a', label: 'Parce qu’un gap ou un glissement peut exécuter le stop au-delà du niveau prévu' },
          { id: 'b', label: 'Parce que les frais n’existent jamais' },
          { id: 'c', label: 'Parce que le calcul interdit les actions' },
        ],
        correctOptionId: 'a',
        explanation: "La formule suppose une exécution au niveau exact du stop ; en pratique, le prix peut être moins favorable.",
      },
    ],
    summary: [
      "La quantité se déduit du risque en euros divisé par la distance au stop.",
      "Il faut vérifier que l'achat est finançable et arrondir vers le bas.",
      "La formule ne protège pas contre le glissement ni les gaps.",
    ],
    keyTerms: [
      { term: "Taille de position", definition: "Quantité calculée pour que la perte au stop-loss reste dans la limite choisie." },
      { term: "Glissement", definition: "Écart entre le prix théorique et le prix effectif d'exécution." },
      { term: "Effet de levier", definition: "Mécanisme d'amplification de l'exposition, absent du simulateur TradeLab v1." },
    ],
    coachPrompt: "Montre-moi étape par étape comment calculer une taille de position.",
  },
  {
    id: 'm5-l2',
    moduleId: 'practice',
    title: 'Analyser une situation fictive',
    shortDescription: "Confronter plusieurs choix face à un scénario imaginaire, sans chercher la certitude.",
    durationMinutes: 6,
    intro:
      "Les situations suivantes sont entièrement fictives. Il n'existe pas de réponse garantie : l'objectif est de raisonner sur le risque, les frais et la cohérence du scénario.",
    sections: [
      {
        title: "Situation : le titre qui s'envole",
        body: [
          "Une entreprise fictive « NovaTech » publie de bons résultats. Son action bondit de 18 % en une séance, avec un volume très élevé. Les réseaux sociaux ne parlent que d'elle. Vous n'aviez pas prévu ce mouvement.",
          "Plusieurs réactions sont possibles : acheter immédiatement par peur de manquer la hausse, attendre un repli, ou ne rien faire. Aucune n'est toujours bonne. Ce qui compte, c'est de définir un scénario, un stop-loss et une taille compatible avec votre risque.",
        ],
        illustration: "scenario",
        illustrationCaption: "Après une forte hausse, le risque de correction augmente souvent. Le plan compte plus que l'émotion.",
      },
      {
        title: "Grille de lecture",
        body: [
          "Posez trois questions avant d'agir : quelle est mon hypothèse et qu'est-ce qui la réfuterait ? Combien je risque si je me trompe ? Le prix actuel offre-t-il encore un rapport gain/risque acceptable ?",
          "Acheter après une hausse de 18 % peut être justifié si l'objectif est plus haut et le stop bien placé, mais le stop devra être plus éloigné ou la taille plus petite. Sans plan, l'achat d'impulsion est surtout motivé par la peur de manquer l'occasion (FOMO).",
        ],
        bullets: [
          "Définir l'invalidation avant d'entrer.",
          "Vérifier le rapport gain/risque au prix actuel, pas au prix d'hier.",
          "Réduire la taille si la volatilité augmente.",
        ],
      },
    ],
    example: {
      title: "Exemple de raisonnement",
      body: [
        "NovaTech cote désormais 118 € après avoir clôturé à 100 € la veille. Un acheteur impulsif entre à 118 € sans stop. Si le titre revient simplement à 105 €, il perd 11 %.",
        "Un autre participant décide d'attendre. Il fixe un scénario : entrée sur un repli vers 108 €, stop à 102 €, objectif à 126 €. Risque : 6 € ; gain potentiel : 18 € ; rapport 3 pour 1. Si le repli n'arrive pas, il ne fait rien. C'est aussi une décision valide.",
      ],
      takeaway: "Ne rien faire est une décision. Ce qui compte est la cohérence entre hypothèse, risque et taille.",
    },
    exercise: {
      type: 'choice',
      prompt: "Après une hausse soudaine de 18 %, quelle est la démarche la plus rigoureuse ?",
      options: [
        { id: 'a', label: 'Acheter tout de suite sans plan pour ne pas manquer la hausse', correct: false, feedback: "Non : c'est typiquement une décision guidée par la peur de manquer l'occasion, sans contrôle du risque." },
        { id: 'b', label: 'Définir un scénario, un stop-loss et une taille adaptée avant toute décision', correct: true, feedback: "Exact : le plan et le risque priment sur la précipitation." },
        { id: 'c', label: 'Emprunter pour acheter davantage', correct: false, feedback: "Non : ajouter du levier sur un mouvement déjà tendu augmente fortement le risque." },
      ],
      explanation: "Une variation passée ne dit pas ce qui va suivre. La décision doit reposer sur un scénario et un risque borné.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que signifie FOMO dans le contexte d'un achat impulsif ?",
        options: [
          { id: 'a', label: 'La peur de manquer une opportunité' },
          { id: 'b', label: 'Un indicateur de volume' },
          { id: 'c', label: 'Un type d’ordre limite' },
        ],
        correctOptionId: 'a',
        explanation: "FOMO (fear of missing out) désigne la peur de manquer une hausse, qui pousse à acheter sans plan.",
      },
      {
        id: 'q2',
        question: "Le prix vient de monter de 18 %. Qu'est-ce que cela implique pour un nouvel achat avec stop-loss ?",
        options: [
          { id: 'a', label: 'Le stop est souvent plus éloigné du prix d’entrée, ce qui réduit la taille autorisée à risque constant' },
          { id: 'b', label: 'Le risque devient automatiquement nul' },
          { id: 'c', label: 'La quantité autorisée augmente toujours' },
        ],
        correctOptionId: 'a',
        explanation: "À risque en euros constant, un stop plus large impose une position plus petite.",
      },
      {
        id: 'q3',
        question: "« Ne rien faire » face à une opportunité apparente est-il acceptable ?",
        options: [
          { id: 'a', label: 'Oui, si le scénario ou le rapport gain/risque ne sont pas convaincants' },
          { id: 'b', label: 'Non, il faut toujours agir' },
          { id: 'c', label: 'Seulement si l’on n’a pas de portefeuille' },
        ],
        correctOptionId: 'a',
        explanation: "Ne pas prendre une opération fait partie de la gestion du risque. L'inaction est une décision rationnelle.",
      },
    ],
    summary: [
      "Une situation fictive n'a pas de réponse certaine : on raisonne en scénarios.",
      "Après une forte hausse, le risque et la taille doivent être réévalués.",
      "Ne rien faire est une décision valable si le plan n'est pas clair.",
    ],
    keyTerms: [
      { term: "FOMO", definition: "Peur de manquer une opportunité, qui pousse à agir précipitamment." },
      { term: "Scénario", definition: "Hypothèse de travail avec ses conditions de validation et d'invalidation." },
      { term: "Invalidation", definition: "Événement ou niveau de prix qui remet en cause le scénario initial." },
    ],
    coachPrompt: "Comment analyser une situation où un actif vient de fortement monter ?",
  },
  {
    id: 'm5-l3',
    moduleId: 'practice',
    title: 'Questions à choix multiples',
    shortDescription: "Vérifier ses acquis sur les marchés, les ordres, le risque et les graphiques.",
    durationMinutes: 6,
    intro:
      "Ce mini-contrôle mélange les notions clés du parcours. Prenez votre temps, lisez chaque proposition et identifiez celle qui est exacte.",
    sections: [
      {
        title: "Ce que l'on vérifie",
        body: [
          "Les questions portent sur la distinction entre les classes d'actifs, le fonctionnement des ordres, la lecture des bougies, le calcul du risque et les limites d'un stop-loss.",
          "Si une question vous résiste, revenez à la leçon correspondante : repérer ce que l'on ne comprend pas encore est plus utile que deviner.",
        ],
        illustration: "thinking",
        illustrationCaption: "Un bon apprentissage consiste à comprendre pourquoi une réponse fausse est fausse.",
      },
      {
        title: "Méthode",
        body: [
          "Éliminez d'abord les réponses qui contiennent des mots absolus du type « toujours », « jamais » ou « garantit ». En finance, les certitudes sont rares.",
          "Relisez ensuite la question : cherche-t-on une perte, un gain, un pourcentage ou un montant ? Beaucoup d'erreurs viennent d'une unité mal lue.",
        ],
      },
    ],
    example: {
      title: "Exemple de raisonnement éliminatoire",
      body: [
        "Question : « Que garantit un stop-loss ? » Réponse A : « un prix d'exécution exact » ; réponse B : « une limitation de la perte, sous réserve de glissement » ; réponse C : « un gain certain ».",
        "Les réponses A et C sont absolues et fausses. La réponse B est la seule qui tienne compte du fonctionnement réel d'un ordre stop.",
      ],
      takeaway: "Éliminer les affirmations absolues aide souvent à trouver la réponse la plus juste.",
    },
    exercise: {
      type: 'choice',
      prompt: "Parmi ces affirmations, laquelle est exacte ?",
      options: [
        { id: 'a', label: 'Un ordre limite garantit d’être exécuté', correct: false, feedback: "Non : il garantit un prix maximum ou minimum, pas l'exécution." },
        { id: 'b', label: 'Une action représente une part du capital d’une entreprise', correct: true, feedback: "Exact : c'est la définition d'une action." },
        { id: 'c', label: 'Un ETF est une monnaie numérique', correct: false, feedback: "Non : un ETF est un fonds négocié en Bourse." },
      ],
      explanation: "Une action est une part de propriété ; un ETF est un panier d'actifs coté ; un ordre limite n'est pas garanti d'être exécuté.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Laquelle de ces affirmations est vraie ?",
        options: [
          { id: 'a', label: 'Un ordre au marché garantit le prix d’exécution' },
          { id: 'b', label: 'Un ordre limite garantit l’exécution' },
          { id: 'c', label: 'Un ordre au marché privilégie l’exécution, un ordre limite privilégie le prix' },
        ],
        correctOptionId: 'c',
        explanation: "L'ordre au marché vise l'exécution immédiate ; l'ordre limite fixe une condition de prix.",
      },
      {
        id: 'q2',
        question: "Avec 10 000 € de capital et un risque de 1 %, quelle perte maximale acceptez-vous sur une opération ?",
        options: [
          { id: 'a', label: '1 000 €' },
          { id: 'b', label: '100 €' },
          { id: 'c', label: '10 €' },
        ],
        correctOptionId: 'b',
        explanation: "10 000 × 1 % = 100 €.",
      },
      {
        id: 'q3',
        question: "Que signifie une bougie rouge sur un graphique en chandeliers ?",
        options: [
          { id: 'a', label: 'La clôture est inférieure à l’ouverture' },
          { id: 'b', label: 'Le prix a atteint zéro' },
          { id: 'c', label: 'Le volume est nul' },
        ],
        correctOptionId: 'a',
        explanation: "Une bougie rouge (ou noire) indique une clôture sous le prix d'ouverture.",
      },
      {
        id: 'q4',
        question: "Avec un levier ×5, quelle est la conséquence d'une baisse de 10 % du marché sur la mise, hors frais ?",
        options: [
          { id: 'a', label: 'Une perte de 10 % de la mise' },
          { id: 'b', label: 'Une perte de 50 % de la mise' },
          { id: 'c', label: 'Un gain de 50 %' },
        ],
        correctOptionId: 'b',
        explanation: "Le levier multiplie la variation par cinq : −10 % × 5 = −50 % sur la mise.",
      },
      {
        id: 'q5',
        question: "Pourquoi TradeLab n'invente-t-il pas de cotation quand le fournisseur ne couvre pas un actif ?",
        options: [
          { id: 'a', label: 'Parce qu’une cotation inventée pourrait induire en erreur sur la réalité du marché' },
          { id: 'b', label: 'Parce que les graphiques seraient plus jolis sans prix' },
          { id: 'c', label: 'Parce que les actifs non couverts n’existent pas' },
        ],
        correctOptionId: 'a',
        explanation: "TradeLab distingue toujours une donnée réelle, différée, simulée ou indisponible. Aucun cours fictif n'est présenté comme réel.",
      },
    ],
    summary: [
      "Un ordre au marché privilégie l'exécution ; un ordre limite privilégie le prix.",
      "Le risque par opération se calcule en pourcentage du capital.",
      "Le levier amplifie les pertes comme les gains.",
    ],
    keyTerms: [
      { term: "Ordre limite", definition: "Ordre conditionné à un prix maximum (achat) ou minimum (vente)." },
      { term: "Risque par opération", definition: "Perte maximale acceptée sur une opération, en pourcentage du capital." },
      { term: "Chandelier japonais", definition: "Représentation d'une période par son ouverture, sa clôture, son plus haut et son plus bas." },
    ],
    coachPrompt: "Pose-moi une question de révision sur les bases du trading.",
  },
  {
    id: 'm5-l4',
    moduleId: 'practice',
    title: 'Études de cas',
    shortDescription: "Analyser deux cas complets, chiffres et frais inclus, comme dans le simulateur.",
    durationMinutes: 7,
    intro:
      "Les deux cas ci-dessous sont fictifs et inspirés du simulateur TradeLab. Ils montrent comment les frais, la taille de position et la discipline transforment un résultat théorique.",
    sections: [
      {
        title: "Cas 1 — Le gain brut qui devient net",
        body: [
          "Vous achetez 10 actions fictives à 40 €, puis vous les revendez à 44 €. Le gain brut paraît simple : 4 € par action, soit 40 €. Mais il faut déduire les frais d'achat et de vente, ici 0,10 % à chaque fois, arrondis au centime.",
          "À l'achat : 400 € de montant, 0,40 € de frais, coût total 400,40 €. À la vente : 440 € de montant, 0,44 € de frais, produit net 439,56 €. Le résultat réalisé est de 439,56 − 400,40 = 39,16 €.",
        ],
        illustration: "journal",
        illustrationCaption: "Un journal de décision permet de comparer le scénario prévu au résultat réellement obtenu.",
      },
      {
        title: "Cas 2 — Le stop-loss respecté",
        body: [
          "Sur un second actif fictif, vous achetez 20 unités à 25 €, soit 500 €. Vous placez un stop-loss à 23 € : le risque par unité est de 2 €, soit 40 € au total, avant frais.",
          "Le prix touche 23 € et la position est clôturée. La perte est réelle mais limitée, conformément au plan. Si vous n'aviez pas placé de stop et que le prix était tombé à 18 €, la perte aurait été de 140 €, soit 3,5 fois plus importante. La discipline a un coût ; l'absence de discipline en a souvent un plus grand.",
        ],
        bullets: [
          "Toujours comparer le résultat net au scénario prévu.",
          "Un stop-loss respecté est une réussite de méthode, même si l'opération est perdante.",
          "Les frais font partie intégrante du calcul de performance.",
        ],
      },
    ],
    example: {
      title: "Ce qu'il faut retenir du Cas 1",
      body: [
        "Le gain brut était de 40 €, soit 10 % du montant investi. Après frais, le gain net est de 39,16 €, soit environ 9,78 % du coût total.",
        "L'écart paraît faible ici, mais il devient important avec des opérations fréquentes ou des montants plus élevés. C'est l'une des raisons pour lesquelles TradeLab affiche toujours les frais simulés avant validation.",
      ],
      takeaway: "Un résultat net se calcule toujours après frais, sur la base du coût total réellement engagé.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Cas 1 : achat de 10 actions à 40 €, vente à 44 €, frais de 0,10 % à l'achat et à la vente (arrondis au centime). Quel est le résultat net réalisé ?",
      unit: '€',
      answer: 39.16,
      tolerance: 0.02,
      hint: "Achat : 400,00 € + 0,40 € = 400,40 €. Vente : 440,00 € − 0,44 € = 439,56 €. Soustrayez.",
      explanation: "439,56 − 400,40 = 39,16 €. Le gain brut de 40 € est réduit de 0,84 € par les frais.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Dans le Cas 1, quel est le montant total déboursé à l'achat ?",
        options: [
          { id: 'a', label: '400,00 €' },
          { id: 'b', label: '400,40 €' },
          { id: 'c', label: '440,00 €' },
        ],
        correctOptionId: 'b',
        explanation: "400 € de montant brut plus 0,40 € de frais d'achat = 400,40 €.",
      },
      {
        id: 'q2',
        question: "Dans le Cas 2, pourquoi une sortie au stop-loss à 23 € peut-elle être considérée comme une bonne opération de méthode ?",
        options: [
          { id: 'a', label: 'Parce que la perte est restée dans la limite prévue par le plan' },
          { id: 'b', label: 'Parce qu’une perte est toujours souhaitable' },
          { id: 'c', label: 'Parce que le stop-loss garantit un gain futur' },
        ],
        correctOptionId: 'a',
        explanation: "Respecter le plan limite la perte et protège le capital pour les opérations suivantes.",
      },
      {
        id: 'q3',
        question: "Que montre la comparaison entre une sortie à 23 € et une baisse jusqu'à 18 € sans stop ?",
        options: [
          { id: 'a', label: 'Que l’absence de stop-loss aurait multiplié la perte par 3,5' },
          { id: 'b', label: 'Que le stop-loss augmente les gains' },
          { id: 'c', label: 'Que les frais sont nuls' },
        ],
        correctOptionId: 'a',
        explanation: "Une baisse de 2 € par unité coûte 40 € ; une baisse de 7 € coûte 140 €, soit 3,5 fois plus.",
      },
    ],
    summary: [
      "Le résultat net tient compte des frais d'achat et de vente.",
      "Respecter un stop-loss limite les pertes et protège le capital.",
      "Comparer le résultat obtenu au scénario initial aide à progresser.",
    ],
    keyTerms: [
      { term: "Résultat net", definition: "Gain ou perte après déduction de tous les frais et ajustements." },
      { term: "Coût total", definition: "Montant brut d'un achat augmenté des frais payés." },
      { term: "Discipline", definition: "Capacité à appliquer le plan défini avant l'opération, surtout quand le marché va contre." },
    ],
    coachPrompt: "Aide-moi à analyser mon Opération simulée la plus récente.",
  },
];
