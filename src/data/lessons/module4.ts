import type { Lesson } from '../../types';

export const MODULE_4_LESSONS: Lesson[] = [
  {
    id: 'm4-l1',
    moduleId: 'risk',
    title: 'Le capital',
    shortDescription: "Comprendre pourquoi le capital disponible est votre première protection.",
    durationMinutes: 5,
    intro:
      "Le capital est l'argent que vous avez décidé d'affecter à votre portefeuille. Sa taille détermine ce que vous pouvez risquer sans mettre en danger le reste de vos finances. En trading, préserver le capital compte souvent plus que gagner vite.",
    sections: [
      {
        title: "Un montant que l'on peut perdre",
        body: [
          "Avant toute opération, posez une règle simple : l'argent placé doit être de l'argent dont vous n'avez pas besoin à court terme et dont une perte totale ne bouleverserait pas votre vie. Adopter cette discipline dès l'apprentissage prépare à la réalité.",
          "Le capital ne se limite pas au solde disponible : il inclut aussi la valeur des positions. Risquer une part trop importante du capital sur une seule idée expose tout le portefeuille à un seul scénario.",
        ],
        illustration: "position-size",
        illustrationCaption: "Le capital total se répartit entre liquidités et positions. Chaque perte réduit la base de départ.",
      },
      {
        title: "L'effet mathématique des pertes",
        body: [
          "Une perte de 50 % exige ensuite un gain de 100 % pour revenir au point de départ. Plus une perte est profonde, plus le chemin de récupération est long. C'est pourquoi limiter les pertes unitaires est un objectif central de la gestion du risque.",
          "Fixer une limite de risque par opération, par exemple un petit pourcentage du capital, empêche une série de mauvaises décisions de détruire le portefeuille.",
        ],
        bullets: [
          "N'engagez que de l'argent dont la perte serait supportable.",
          "Une grosse perte coûte beaucoup plus qu'un petit gain équivalent.",
          "Le capital total inclut le cash et la valeur des positions.",
        ],
      },
    ],
    example: {
      title: 'Exemple pratique : 10 000 € et 1 % de risque',
      body: [
        "Avec un capital de 10 000 €, risquer 1 % par opération correspond à 100 € de perte maximale acceptée. Si votre stop-loss est touché, vous perdez 100 € et conservez 9 900 €.",
        "Même après cinq pertes consécutives de 1 %, il reste environ 9 510 €. Le portefeuille a baissé d'environ 5 %, ce qui reste récupérable, contrairement à une perte de 50 %.",
      ],
      takeaway: "Le risque par opération se définit en pourcentage du capital, pas en fonction de l'envie de gagner.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Votre capital est de 10 000 € et vous limitez votre risque à 1 % par opération. Combien d'euros pouvez-vous risquer au maximum ?",
      unit: '€',
      answer: 100,
      tolerance: 0.01,
      hint: "1 % de 10 000 € = 10 000 × 1 ÷ 100.",
      explanation: "10 000 × 1 % = 100 €.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Qu'est-ce que le capital d'un portefeuille ?",
        options: [
          { id: 'a', label: 'Le solde disponible et la valeur des positions' },
          { id: 'b', label: 'Uniquement les gains déjà réalisés' },
          { id: 'c', label: 'Le montant des frais payés' },
        ],
        correctOptionId: 'a',
        explanation: "Le capital total regroupe le cash disponible et la valeur actuelle des positions.",
      },
      {
        id: 'q2',
        question: "Après une perte de 50 %, quelle hausse est nécessaire pour retrouver le capital initial ?",
        options: [
          { id: 'a', label: '+50 %' },
          { id: 'b', label: '+100 %' },
          { id: 'c', label: '+25 %' },
        ],
        correctOptionId: 'b',
        explanation: "De 100 à 50, puis de 50 à 100 : il faut doubler, soit +100 %.",
      },
      {
        id: 'q3',
        question: "Quel est le bon réflexe avant de commencer ?",
        options: [
          { id: 'a', label: 'Définir l’argent que l’on peut accepter de perdre' },
          { id: 'b', label: 'Emprunter pour augmenter le capital' },
          { id: 'c', label: 'Investir tout le capital sur une seule opération' },
        ],
        correctOptionId: 'a',
        explanation: "La gestion du risque commence par la définition d'un capital dont la perte reste supportable.",
      },
    ],
    summary: [
      "Le capital total comprend le cash et la valeur des positions.",
      "Les pertes profondes sont difficiles à récupérer mathématiquement.",
      "Limiter le risque par opération protège la capacité à continuer d'apprendre.",
    ],
    keyTerms: [
      { term: "Capital", definition: "Ensemble des ressources affectées au portefeuille : liquidités et valeur des positions." },
      { term: "Risque par opération", definition: "Perte maximale acceptée sur une opération, souvent exprimée en pourcentage du capital." },
      { term: "Drawdown", definition: "Baisse du portefeuille depuis son plus haut niveau atteint." },
    ],
    coachPrompt: "Pourquoi faut-il protéger son capital en trading ?",
  },
  {
    id: 'm4-l2',
    moduleId: 'risk',
    title: 'Risque par opération',
    shortDescription: "Calculer une taille de position à partir du capital, du stop-loss et de la perte acceptée.",
    durationMinutes: 7,
    intro:
      "Le risque par opération est la perte maximale que vous acceptez si le prix atteint votre stop-loss. Il se calcule en euros, puis se traduit en quantité d'actifs à acheter. C'est la base d'une taille de position maîtrisée.",
    sections: [
      {
        title: "La formule en trois étapes",
        body: [
          "Étape 1 : calculez le montant que vous acceptez de perdre. Par exemple 1 % d'un capital de 10 000 €, soit 100 €. Étape 2 : mesurez la distance entre le prix d'entrée et le stop-loss par unité. Étape 3 : divisez le montant risqué par cette distance pour obtenir la quantité.",
          "Formule : quantité = (capital × risque en %) ÷ (prix d'entrée − prix du stop-loss). Pour une position longue, le stop-loss est placé sous le prix d'entrée.",
        ],
        illustration: "position-size",
        illustrationCaption: "Même capital, même risque en euros : plus le stop est loin, plus la quantité doit être petite.",
      },
      {
        title: "Frais, volatilité et arrondis",
        body: [
          "Les frais réduisent légèrement la quantité possible et le stop-loss peut glisser lors d'une exécution réelle. Il est donc prudent de prendre une marge, par exemple en arrondissant la quantité vers le bas ou en prévoyant les frais dans le calcul.",
          "Sur un actif très volatil, un stop-loss très proche sera souvent touché par le bruit normal du marché. À l'inverse, un stop très large impose une quantité plus faible pour conserver le même risque en euros.",
        ],
        bullets: [
          "Risque en € = capital × pourcentage choisi.",
          "Distance au stop = prix d'entrée − stop-loss.",
          "Quantité = risque en € ÷ distance au stop.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : 5 000 € de capital",
      body: [
        "Capital : 5 000 €. Risque accepté : 0,5 %, soit 25 €. Entrée prévue à 50 €, stop-loss à 48 € : la distance est de 2 € par action.",
        "Quantité maximale = 25 ÷ 2 = 12,5 actions. En arrondissant à l'unité inférieure, on achète 12 actions. Si le stop est touché, la perte théorique est d'environ 24 €, hors frais et glissement.",
      ],
      takeaway: "La quantité découle du risque accepté et de la distance au stop, pas de l'envie d'acheter beaucoup.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Capital 5 000 €, risque 0,5 % par opération. Entrée 50 €, stop-loss 48 €. Quelle quantité maximale d'actions (arrondie à l'unité inférieure) ?",
      unit: 'actions',
      answer: 12,
      tolerance: 0,
      hint: "Risque en euros = 5 000 × 0,5 % = 25 €. Distance au stop = 2 € par action.",
      explanation: "25 ÷ 2 = 12,5. En arrondissant vers le bas pour ne pas dépasser le risque : 12 actions.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Comment calcule-t-on la quantité à acheter selon le risque par opération ?",
        options: [
          { id: 'a', label: 'Risque en euros ÷ distance entre l’entrée et le stop-loss' },
          { id: 'b', label: 'Capital total ÷ prix d’entrée' },
          { id: 'c', label: 'Risque en euros × prix d’entrée' },
        ],
        correctOptionId: 'a',
        explanation: "On divise la perte maximale acceptée par la perte par unité si le stop est atteint.",
      },
      {
        id: 'q2',
        question: "À risque en euros identique, que se passe-t-il si le stop-loss est plus éloigné du prix d'entrée ?",
        options: [
          { id: 'a', label: 'La quantité à acheter diminue' },
          { id: 'b', label: 'La quantité à acheter augmente' },
          { id: 'c', label: 'La quantité ne change pas' },
        ],
        correctOptionId: 'a',
        explanation: "Chaque unité risquant davantage, il faut en acheter moins pour garder la même perte maximale.",
      },
      {
        id: 'q3',
        question: "Pourquoi arrondir la quantité vers le bas ?",
        options: [
          { id: 'a', label: 'Pour ne pas dépasser le risque maximal fixé' },
          { id: 'b', label: 'Pour garantir un gain plus élevé' },
          { id: 'c', label: 'Parce que les fractions sont interdites' },
        ],
        correctOptionId: 'a',
        explanation: "Arrondir vers le bas maintient la perte théorique sous le plafond choisi.",
      },
    ],
    summary: [
      "Le risque par opération se fixe en pourcentage du capital.",
      "La quantité dépend de la distance entre l'entrée et le stop-loss.",
      "Frais, glissement et volatilité imposent une marge de prudence.",
    ],
    keyTerms: [
      { term: "Taille de position", definition: "Quantité d'un actif achetée ou vendue pour une opération." },
      { term: "Distance au stop", definition: "Écart entre le prix d'entrée et le niveau du stop-loss." },
      { term: "Risque par opération", definition: "Perte potentielle maximale acceptée si le stop-loss est atteint." },
    ],
    coachPrompt: "Comment calculer la taille d'une position selon le risque par opération ?",
  },
  {
    id: 'm4-l3',
    moduleId: 'risk',
    title: 'Stop-loss',
    shortDescription: "Comprendre ce niveau de sortie automatique, son utilité et ses limites.",
    durationMinutes: 6,
    intro:
      "Un stop-loss est un ordre ou un niveau prédéfini qui clôture une position lorsque le prix atteint une perte jugée inacceptable. Son rôle est de limiter les dégâts quand le marché va contre votre scénario. Ce n'est pas une garantie : il peut glisser.",
    sections: [
      {
        title: "À quoi sert un stop-loss ?",
        body: [
          "Avant d'ouvrir une position, vous définissez le prix auquel votre hypothèse est invalidée. Pour un achat, ce prix est inférieur au prix d'entrée. Si le marché l'atteint, la position est vendue et la perte est réalisée, limitée à un montant prévu.",
          "Le stop-loss protège contre deux ennemis : un retournement violent et vous-même. Il évite de repousser sans cesse la décision de vendre en espérant un rebond, ou de moyenner à la baisse sans plan.",
        ],
        illustration: "risk-reward",
        illustrationCaption: "Le stop-loss matérialise le risque accepté ; le take-profit matérialise l'objectif.",
      },
      {
        title: "Limites et bon usage",
        body: [
          "Un stop-loss n'est pas un ordre magique. Sur un marché réel, un gap ou une chute brutale peut l'exécuter nettement plus bas que son niveau. Même avec une règle stricte, le prix obtenu reste celui du marché au moment du déclenchement, ce qui illustre ce risque de glissement.",
          "Un stop trop serré sera souvent déclenché par la volatilité normale ; un stop trop large fait peser une perte importante sur le portefeuille. Le bon niveau dépend de la volatilité de l'actif et de la structure du graphique, pas d'un pourcentage universel.",
        ],
        bullets: [
          "Le stop-loss limite la perte, il ne la supprime pas.",
          "En cas de gap, le prix d'exécution peut être moins favorable.",
          "Si les cotations sont périmées, une surveillance en temps réel n'est plus fiable : il faut des données fraîches pour évaluer un niveau.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : achat à 100 €, stop à 95 €",
      body: [
        "Vous achetez une action à 100 € avec un stop-loss à 95 €. Le risque par action est de 5 €, soit 5 % avant frais. Pour un achat de 10 actions, la perte maximale prévue est d'environ 50 €.",
        "Si le marché chute directement à 93 €, un stop-loss au marché peut être exécuté autour de 93 €, soit une perte de 70 €. C'est le glissement : le niveau de stop n'est pas un prix garanti.",
      ],
      takeaway: "Le stop-loss définit le risque que vous acceptez ; le prix d'exécution réel peut être moins favorable.",
    },
    exercise: {
      type: 'choice',
      prompt: "Pour une position longue, où se place logiquement le stop-loss ?",
      options: [
        { id: 'a', label: 'Sous le prix d’entrée, à un niveau qui invalide le scénario', correct: true, feedback: "Exact : le stop-loss d'une position longue se place sous le prix d'entrée." },
        { id: 'b', label: 'Au-dessus du prix d’entrée, pour sécuriser un gain', correct: false, feedback: "Non : au-dessus du prix d'entrée, il s'agit plutôt d'un objectif de prise de profit (take-profit)." },
        { id: 'c', label: 'Exactement au prix d’entrée', correct: false, feedback: "Non : un stop au prix d'entrée serait touché immédiatement par les frais et le spread." },
      ],
      explanation: "Pour une position longue, le stop-loss se situe sous le prix d'entrée et borne la perte.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Quel est le rôle principal d'un stop-loss ?",
        options: [
          { id: 'a', label: 'Limiter la perte sur une position' },
          { id: 'b', label: 'Garantir un gain' },
          { id: 'c', label: 'Augmenter la taille de la position' },
        ],
        correctOptionId: 'a',
        explanation: "Le stop-loss vise à clôturer la position quand le scénario est invalidé, pour borner la perte.",
      },
      {
        id: 'q2',
        question: "Un stop-loss à 95 € garantit-il une exécution exactement à 95 € ?",
        options: [
          { id: 'a', label: 'Oui, toujours' },
          { id: 'b', label: 'Non : un gap ou un glissement peut donner un prix moins favorable' },
          { id: 'c', label: 'Oui, sur les actions uniquement' },
        ],
        correctOptionId: 'b',
        explanation: "Le stop-loss est un déclencheur, pas une garantie de prix d'exécution.",
      },
      {
        id: 'q3',
        question: "Pourquoi un stop-loss trop proche du prix d'entrée est-il souvent problématique ?",
        options: [
          { id: 'a', label: 'Parce que la volatilité normale du marché peut le déclencher facilement' },
          { id: 'b', label: 'Parce qu’il empêche les frais d’être prélevés' },
          { id: 'c', label: 'Parce qu’il rend le gain illégal' },
        ],
        correctOptionId: 'a',
        explanation: "Un stop trop serré risque d'être touché par le bruit habituel du marché, avant que le scénario ne se réalise.",
      },
    ],
    summary: [
      "Le stop-loss clôture une position lorsque le scénario est invalidé.",
      "Il limite la perte mais ne garantit pas le prix d'exécution.",
      "Son placement dépend de la volatilité et de la structure du marché.",
    ],
    keyTerms: [
      { term: "Stop-loss", definition: "Niveau ou ordre qui clôture une position pour limiter une perte." },
      { term: "Take-profit", definition: "Niveau ou ordre qui clôture une position pour concrétiser un gain objectif." },
      { term: "Gap", definition: "Écart de prix important entre la clôture d'une séance et l'ouverture suivante." },
    ],
    coachPrompt: "À quoi sert un stop-loss et quelles sont ses limites ?",
  },
  {
    id: 'm4-l4',
    moduleId: 'risk',
    title: 'Ratio risque/rendement',
    shortDescription: "Comparer le gain potentiel au risque pris, sans oublier le taux de réussite.",
    durationMinutes: 6,
    intro:
      "Le ratio risque/rendement compare ce que vous pouvez gagner à ce que vous acceptez de perdre. Il aide à juger si une opportunité mérite d'être prise, mais il ne suffit pas : il faut aussi estimer la probabilité de réussite.",
    sections: [
      {
        title: "Calculer le rapport gain/risque",
        body: [
          "Pour une position longue, le risque est la distance entre l'entrée et le stop-loss ; le gain potentiel est la distance entre l'entrée et l'objectif (take-profit). On divise le gain potentiel par le risque pour obtenir le rapport gain/risque.",
          "Exemple : entrée 100 €, stop 95 € (risque 5 €), objectif 115 € (gain 15 €). Le rapport gain/risque est de 15 ÷ 5 = 3. On dit parfois « 3 pour 1 » ou, selon les conventions, « risque/rendement de 1 pour 3 ». L'important est de préciser le sens.",
        ],
        illustration: "risk-reward",
        illustrationCaption: "Gain potentiel 15 € pour 5 € de risque : un rapport de 3 pour 1.",
      },
      {
        title: "Pourquoi un bon ratio ne suffit pas",
        body: [
          "Un objectif éloigné a moins de chances d'être atteint qu'un objectif proche. Un ratio de 3 pour 1 n'est intéressant que si le scénario a une probabilité raisonnable de se réaliser. À l'inverse, un ratio faible peut être rentable avec un taux de réussite élevé, à condition que les pertes restent maîtrisées.",
          "Le ratio ne dit rien du nombre d'opportunités ni des frais. Il sert à comparer des scénarios et à éviter les opérations où l'on risque beaucoup pour gagner peu.",
        ],
        bullets: [
          "Rapport gain/risque = gain potentiel ÷ risque.",
          "Un objectif lointain est souvent moins probable qu'un objectif proche.",
          "Un ratio élevé ne compense pas un taux de réussite très faible.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : deux scénarios",
      body: [
        "Scénario A : risque 10 € pour un gain potentiel de 10 € (rapport 1). Il faut réussir plus d'une fois sur deux, avant frais, pour être rentable.",
        "Scénario B : risque 10 € pour un gain potentiel de 30 € (rapport 3). Une réussite sur trois suffit à l'équilibre brut. Mais si l'objectif est très improbable, le scénario B peut être moins intéressant que prévu.",
      ],
      takeaway: "Le ratio gain/risque se juge avec la probabilité estimée et les frais, jamais seul.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Entrée 100 €, stop-loss 95 €, objectif 115 €. Quel est le rapport gain potentiel / risque ?",
      unit: ': 1',
      answer: 3,
      tolerance: 0.01,
      hint: "Risque = 100 − 95 = 5 €. Gain potentiel = 115 − 100 = 15 €.",
      explanation: "15 ÷ 5 = 3. Le gain potentiel représente trois fois le risque pris.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Comment calcule-t-on le rapport gain/risque d'une position longue ?",
        options: [
          { id: 'a', label: '(Objectif − entrée) ÷ (entrée − stop-loss)' },
          { id: 'b', label: '(Entrée − stop-loss) ÷ (objectif − entrée)' },
          { id: 'c', label: 'Objectif ÷ capital total' },
        ],
        correctOptionId: 'a',
        explanation: "On divise le gain potentiel (objectif − entrée) par le risque (entrée − stop-loss).",
      },
      {
        id: 'q2',
        question: "Un rapport gain/risque de 3 pour 1 garantit-il la rentabilité ?",
        options: [
          { id: 'a', label: 'Oui, toujours' },
          { id: 'b', label: 'Non : cela dépend aussi de la probabilité d’atteindre l’objectif et des frais' },
          { id: 'c', label: 'Oui, si l’on n’utilise pas de stop-loss' },
        ],
        correctOptionId: 'b',
        explanation: "Le ratio ne suffit pas : un objectif ambitieux peut rarement être atteint.",
      },
      {
        id: 'q3',
        question: "Avec un rapport gain/risque de 1 pour 1 et sans frais, quel taux de réussite faut-il dépasser pour être rentable ?",
        options: [
          { id: 'a', label: '25 %' },
          { id: 'b', label: '50 %' },
          { id: 'c', label: '90 %' },
        ],
        correctOptionId: 'b',
        explanation: "Si chaque gain et chaque perte ont la même taille, il faut gagner plus d'une fois sur deux pour être positif.",
      },
    ],
    summary: [
      "Le rapport gain/risque compare le gain potentiel à la perte acceptée.",
      "Il s'exprime gain ÷ risque, avec une convention à préciser.",
      "Il doit être combiné à la probabilité estimée et aux frais.",
    ],
    keyTerms: [
      { term: "Ratio risque/rendement", definition: "Comparaison entre le risque pris et le gain potentiel d'une opération." },
      { term: "Taux de réussite", definition: "Proportion d'opérations gagnantes parmi les opérations clôturées." },
      { term: "Objectif (take-profit)", definition: "Niveau de prix visé pour clôturer une position en gain." },
    ],
    coachPrompt: "Qu'est-ce qu'un ratio risque/rendement et comment le calculer ?",
  },
  {
    id: 'm4-l5',
    moduleId: 'risk',
    title: 'Diversification',
    shortDescription: "Répartir son portefeuille pour éviter que tout dépende d'une seule position.",
    durationMinutes: 5,
    intro:
      "La diversification consiste à répartir son argent entre plusieurs actifs ou classes d'actifs pour réduire l'impact d'une mauvaise performance isolée. Elle ne supprime pas le risque de marché : en cas de crise, beaucoup d'actifs peuvent baisser ensemble.",
    sections: [
      {
        title: "Ne pas mettre tous ses œufs dans le même panier",
        body: [
          "Si tout votre portefeuille est investi dans une seule action et que celle-ci chute de 30 %, votre portefeuille perd 30 %. Réparti sur cinq positions de poids comparable, l'impact direct de cette baisse est d'environ 6 %, avant les effets sur les autres positions.",
          "La diversification peut se faire entre entreprises, secteurs, zones géographiques ou classes d'actifs. Un ETF large est déjà diversifié en interne, contrairement à une action unique.",
        ],
        illustration: "diversification",
        illustrationCaption: "Répartir le capital limite le poids d'une mauvaise position, sans annuler le risque global.",
      },
      {
        title: "Diversifier ne veut pas dire saupoudrer",
        body: [
          "Multiplier les positions sans logique peut créer une illusion de sécurité : vingt actions technologiques restent très corrélées. À l'inverse, trop de lignes rendent le suivi difficile, surtout pour un débutant.",
          "La corrélation mesure la tendance de deux actifs à évoluer ensemble. Ajouter un actif qui baisse quand les autres baissent n'apporte pas de vraie diversification. Enfin, diversifier ne protège pas contre une baisse générale des marchés.",
        ],
        bullets: [
          "Répartir entre plusieurs actifs et secteurs.",
          "Vérifier que les positions ne dépendent pas toutes du même facteur.",
          "Accepter que la diversification réduise aussi le potentiel de gain d'une seule position.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : 10 000 € répartis",
      body: [
        "Portefeuille A : 10 000 € sur une seule action. Une baisse de 25 % coûte 2 500 €.",
        "Portefeuille B : 2 000 € sur chacune de cinq actions de secteurs différents. Si une action baisse de 25 % et que les autres restent stables, la perte est de 500 €, soit 5 % du portefeuille. Si toutes baissent de 25 % en même temps, la perte reste de 25 % : la diversification n'a pas protégé contre le risque commun.",
      ],
      takeaway: "La diversification réduit le risque spécifique, pas le risque de marché global.",
    },
    exercise: {
      type: 'choice',
      prompt: "Vous détenez cinq actions de cinq entreprises technologiques différentes. Sont-elles réellement diversifiées ?",
      options: [
        { id: 'a', label: 'Non, car elles dépendent fortement du même secteur et peuvent baisser ensemble', correct: true, feedback: "Exact : cinq entreprises du même secteur restent très corrélées." },
        { id: 'b', label: 'Oui, car ce sont cinq entreprises différentes', correct: false, feedback: "Insuffisant : la diversification par secteur et par facteur de risque compte aussi." },
        { id: 'c', label: 'Oui, car le risque est totalement supprimé', correct: false, feedback: "Non : la diversification ne supprime jamais tout le risque." },
      ],
      explanation: "La diversification réelle dépend de la corrélation entre les actifs, pas seulement de leur nombre.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Quel est l'objectif principal de la diversification ?",
        options: [
          { id: 'a', label: 'Réduire l’impact d’une mauvaise performance isolée' },
          { id: 'b', label: 'Garantir un rendement positif' },
          { id: 'c', label: 'Supprimer tous les risques' },
        ],
        correctOptionId: 'a',
        explanation: "La diversification limite le poids d'une position malheureuse dans le portefeuille.",
      },
      {
        id: 'q2',
        question: "La diversification protège-t-elle d'une baisse générale de tous les marchés ?",
        options: [
          { id: 'a', label: 'Oui, totalement' },
          { id: 'b', label: 'Non, elle réduit surtout le risque spécifique' },
          { id: 'c', label: 'Seulement sur les cryptomonnaies' },
        ],
        correctOptionId: 'b',
        explanation: "En crise, les corrélations augmentent souvent : la diversification ne supprime pas le risque systémique.",
      },
      {
        id: 'q3',
        question: "Que mesure la corrélation entre deux actifs ?",
        options: [
          { id: 'a', label: 'Leur tendance à évoluer ensemble' },
          { id: 'b', label: 'Le montant des frais de courtage' },
          { id: 'c', label: 'Leur niveau de dividendes' },
        ],
        correctOptionId: 'a',
        explanation: "Deux actifs corrélés positivement ont tendance à monter et baisser en même temps.",
      },
    ],
    summary: [
      "Diversifier consiste à répartir le capital entre plusieurs risques différents.",
      "Cela réduit l'impact d'une mauvaise position isolée.",
      "Cela ne supprime ni le risque global ni les baisses simultanées.",
    ],
    keyTerms: [
      { term: "Diversification", definition: "Répartition du capital entre plusieurs actifs pour réduire le risque spécifique." },
      { term: "Corrélation", definition: "Tendance de deux actifs à évoluer dans le même sens ou en sens opposé." },
      { term: "Risque spécifique", definition: "Risque propre à une entreprise ou un actif, réductible par la diversification." },
    ],
    coachPrompt: "Explique-moi la diversification et ses limites.",
  },
  {
    id: 'm4-l6',
    moduleId: 'risk',
    title: 'Effet de levier et dangers',
    shortDescription: "Comprendre comment emprunter pour amplifier une exposition amplifie aussi les pertes.",
    durationMinutes: 6,
    intro:
      "L'effet de levier consiste à utiliser un montant supérieur à son capital pour prendre une position. Il amplifie les gains potentiels, mais aussi les pertes : avec un levier élevé, un mouvement défavorable modéré peut effacer une grande partie de la mise.",
    sections: [
      {
        title: "Comment fonctionne le levier",
        body: [
          "Avec un levier de 5, une mise de 1 000 € permet de contrôler une exposition de 5 000 €. Si le marché monte de 10 %, la position gagne 500 €, soit 50 % de la mise. Mais s'il baisse de 10 %, la position perd 500 €, soit 50 % de la mise.",
          "Les courtiers imposent une marge minimale et peuvent fermer automatiquement les positions quand les pertes approchent la mise : c'est l'appel de marge ou la liquidation. Le levier peut donc faire perdre plus que la baisse du sous-jacent, parfois la totalité du dépôt.",
        ],
        illustration: "leverage",
        illustrationCaption: "Avec un levier ×5, une variation de 10 % du marché représente 50 % de la mise.",
      },
      {
        title: "Pourquoi le levier exige beaucoup de prudence",
        body: [
          "Les CFD, contrats à terme et positions à découvert utilisent des mécanismes spécifiques : financement overnight, appels de marge, prix de liquidation, spreads élargis. Les aborder sans comprendre ces règles donne une fausse impression de maîtrise.",
          "C'est pourquoi il est plus sage de maîtriser d'abord les positions longues au comptant sur actions, ETF et cryptomonnaies. Le Forex, les indices et les matières premières demandent des connaissances supplémentaires, notamment sur le levier.",
        ],
        bullets: [
          "Le levier multiplie l'exposition, donc les gains et les pertes.",
          "Une perte peut dépasser la baisse en pourcentage de l'actif.",
          "Sans maîtrise de la marge, une variation modérée peut effacer toute la mise.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : levier ×5 et baisse de 10 %",
      body: [
        "Vous engagez 1 000 € avec un levier ×5, soit une exposition de 5 000 €. Le marché baisse de 10 % : la perte est de 500 €, soit 50 % de votre mise initiale.",
        "Sans levier, la même baisse de 10 % sur 1 000 € n'aurait coûté que 100 €. Le levier a multiplié la perte par cinq.",
      ],
      takeaway: "Le levier ne crée pas de rendement : il amplifie mécaniquement le risque.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Vous investissez 1 000 € avec un levier ×5 (exposition 5 000 €). Le marché baisse de 10 %. Quelle perte en pourcentage de votre mise initiale, hors frais ?",
      unit: '%',
      answer: 50,
      tolerance: 0.1,
      hint: "Perte sur l'exposition = 5 000 × 10 % = 500 €. Rapportez ce montant à la mise de 1 000 €.",
      explanation: "500 € de perte pour 1 000 € de mise = 50 % de perte.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que fait l'effet de levier ?",
        options: [
          { id: 'a', label: 'Il augmente l’exposition au marché et amplifie gains comme pertes' },
          { id: 'b', label: 'Il garantit un gain plus élevé' },
          { id: 'c', label: 'Il supprime le risque de perte' },
        ],
        correctOptionId: 'a',
        explanation: "Le levier amplifie mécaniquement l'exposition, donc les résultats dans les deux sens.",
      },
      {
        id: 'q2',
        question: "Avec un levier ×10, quelle variation du marché efface toute la mise si l'on ignore les frais ?",
        options: [
          { id: 'a', label: 'Une baisse de 10 %' },
          { id: 'b', label: 'Une baisse de 1 %' },
          { id: 'c', label: 'Une baisse de 50 %' },
        ],
        correctOptionId: 'a',
        explanation: "Une exposition dix fois supérieure à la mise fait perdre 100 % de celle-ci pour une baisse de 10 %.",
      },
      {
        id: 'q3',
        question: "Pourquoi l'effet de levier est-il particulièrement dangereux pour un débutant ?",
        options: [
          { id: 'a', label: 'Il amplifie les pertes et peut effacer toute la mise si la marge est mal maîtrisée' },
          { id: 'b', label: 'Il garantit des gains plus élevés' },
          { id: 'c', label: 'Il supprime le risque de variation des prix' },
        ],
        correctOptionId: 'a',
        explanation: "Avec un levier, une variation défavorable même faible sur l'actif suffit à consommer la marge et à provoquer la liquidation de la position.",
      },
    ],
    summary: [
      "Le levier permet une exposition supérieure au capital engagé.",
      "Il amplifie les gains mais aussi les pertes, jusqu'à la mise entière.",
      "Le levier amplifie les gains comme les pertes, jusqu'à la mise entière.",
    ],
    keyTerms: [
      { term: "Effet de levier", definition: "Mécanisme permettant de contrôler une exposition supérieure à son capital." },
      { term: "Marge", definition: "Montant de garantie exigé pour maintenir une position à effet de levier." },
      { term: "Appel de marge", definition: "Demande de fonds supplémentaires ou fermeture forcée lorsque la garantie devient insuffisante." },
    ],
    coachPrompt: "Explique-moi l'effet de levier et pourquoi il est dangereux.",
  },
];
