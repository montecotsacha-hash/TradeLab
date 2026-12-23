import type { Lesson } from '../../types';

export const MODULE_3_LESSONS: Lesson[] = [
  {
    id: 'm3-l1',
    moduleId: 'charts',
    title: 'Chandeliers japonais',
    shortDescription: "Lire en un coup d'œil l'ouverture, la clôture, le plus haut et le plus bas d'une période.",
    durationMinutes: 6,
    intro:
      "Un chandelier japonais (ou bougie) résume l'activité d'un actif sur une période : ouverture, clôture, plus haut et plus bas. Quatre prix suffisent à raconter la bataille entre acheteurs et vendeurs.",
    sections: [
      {
        title: "Anatomie d'une bougie",
        body: [
          "Le corps représente l'écart entre le prix d'ouverture et le prix de clôture. S'il est vert (ou blanc), la clôture est supérieure à l'ouverture ; s'il est rouge (ou noir), la clôture est inférieure à l'ouverture.",
          "Les mèches, aussi appelées ombres, montrent les extrêmes atteints pendant la période : la mèche haute relie le plus haut au corps, la mèche basse relie le plus bas au corps. Une longue mèche haute signale que les acheteurs ont poussé le prix haut avant que les vendeurs ne le repoussent.",
        ],
        illustration: "candlesticks",
        illustrationCaption: "Corps = ouverture/clôture. Mèches = plus haut et plus bas de la période.",
      },
      {
        title: "Lire le contexte, pas seulement la forme",
        body: [
          "Une bougie isolée ne prédit rien. Le même « marteau » peut annoncer un retournement après une longue baisse, ou n'être qu'une simple hésitation dans un marché sans tendance. C'est la position de la bougie dans le graphique, le volume et les niveaux voisins qui donnent du sens.",
          "Changez d'unité de temps et l'histoire change : une bougie verte sur 5 minutes peut être une petite fluctuation à l'intérieur d'une tendance baissière quotidienne.",
        ],
        bullets: [
          "Corps long = mouvement directionnel fort sur la période.",
          "Petit corps et longues mèches = hésitation, indécision.",
          "Toujours replacer la bougie dans son contexte et son unité de temps.",
        ],
      },
    ],
    example: {
      title: 'Exemple pratique : une bougie verte',
      body: [
        "Une action ouvre à 100 €, monte jusqu'à 110 €, descend jusqu'à 98 €, puis clôture à 108 €. Le corps vert va de 100 à 108 €, soit +8 %. La mèche haute mesure 2 € (110 − 108) et la mèche basse 2 € (100 − 98).",
        "La bougie indique une clôture solide près du plus haut, mais elle ne dit pas ce qui se passera à l'ouverture suivante.",
      ],
      takeaway: "Une bougie résume une période passée ; elle ne contient aucune certitude sur la suivante.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Une bougie ouvre à 100 € et clôture à 108 €. Quelle est la variation de la période, en pourcentage ?",
      unit: '%',
      answer: 8,
      tolerance: 0.1,
      hint: "Variation = (clôture − ouverture) ÷ ouverture × 100.",
      explanation: "(108 − 100) ÷ 100 × 100 = +8 %.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que représente le corps d'un chandelier japonais ?",
        options: [
          { id: 'a', label: "L'écart entre l'ouverture et la clôture" },
          { id: 'b', label: "L'écart entre le plus haut et le plus bas" },
          { id: 'c', label: 'Le volume échangé' },
        ],
        correctOptionId: 'a',
        explanation: "Le corps va de l'ouverture à la clôture. Les mèches représentent les extrêmes.",
      },
      {
        id: 'q2',
        question: "Une bougie verte signifie que :",
        options: [
          { id: 'a', label: 'La clôture est supérieure à l’ouverture' },
          { id: 'b', label: 'Le prix a baissé sur la période' },
          { id: 'c', label: 'Le prix va continuer de monter' },
        ],
        correctOptionId: 'a',
        explanation: "Une bougie verte indique une clôture au-dessus de l'ouverture. Cela ne dit rien de la suite.",
      },
      {
        id: 'q3',
        question: "Pourquoi une bougie isolée est-elle insuffisante pour décider ?",
        options: [
          { id: 'a', label: 'Parce qu’elle doit être replacée dans le contexte, l’unité de temps et le volume' },
          { id: 'b', label: 'Parce que les chandeliers ne contiennent aucune donnée' },
          { id: 'c', label: 'Parce qu’ils ne fonctionnent que sur le Forex' },
        ],
        correctOptionId: 'a',
        explanation: "La forme d'une bougie prend sens par rapport à la tendance, aux niveaux clés et aux volumes.",
      },
    ],
    summary: [
      "Un chandelier résume ouverture, clôture, plus haut et plus bas d'une période.",
      "Le corps montre le mouvement net, les mèches montrent les extrêmes.",
      "Une bougie ne prédit rien sans contexte.",
    ],
    keyTerms: [
      { term: "Chandelier japonais", definition: "Représentation graphique des quatre prix clés d'une période : ouverture, plus haut, plus bas, clôture." },
      { term: "Mèche (ombre)", definition: "Trait au-dessus ou au-dessous du corps montrant le plus haut ou le plus bas atteint." },
      { term: "Unité de temps", definition: "Durée couverte par chaque bougie : 1 minute, 1 heure, 1 jour, etc." },
    ],
    coachPrompt: "Comment lire les chandeliers japonais ?",
  },
  {
    id: 'm3-l2',
    moduleId: 'charts',
    title: 'Supports et résistances',
    shortDescription: "Repérer les zones où le prix a déjà réagi et où l'offre et la demande peuvent s'inverser.",
    durationMinutes: 6,
    intro:
      "Un support est une zone où le prix a tendance à trouver des acheteurs et à rebondir. Une résistance est une zone où il rencontre des vendeurs et recule. Ce sont des zones de réaction, pas des murs infranchissables.",
    sections: [
      {
        title: "Des zones, pas des lignes parfaites",
        body: [
          "Les supports et résistances se dessinent en observant les plus bas et les plus hauts significatifs d'un graphique. Plus une zone a été testée plusieurs fois avec des réactions claires, plus elle est jugée importante par les participants.",
          "Il faut les considérer comme des zones épaisses : deux ou trois touches proches comptent souvent plus qu'un niveau au centime près. Un léger dépassement suivi d'un retour rapide est fréquent (on parle parfois de « stop hunt » ou de fausse cassure).",
        ],
        illustration: "support-resistance",
        illustrationCaption: "Le prix rebondit plusieurs fois sur le support et bute sur la résistance.",
      },
      {
        title: "Cassure et inversion de rôle",
        body: [
          "Quand le prix franchit nettement une résistance, celle-ci peut devenir un support lors d'un retour ultérieur. Inversement, un support cassé peut se transformer en résistance. Cette inversion n'est jamais automatique : elle demande une confirmation.",
          "Les zones fonctionnent d'autant mieux qu'elles sont visibles sur plusieurs unités de temps et accompagnées d'un volume inhabituel lors des réactions ou des cassures.",
        ],
        bullets: [
          "Support : zone d'achat potentielle, sous le prix.",
          "Résistance : zone de vente potentielle, au-dessus du prix.",
          "Une cassure peut être fausse : attendez une confirmation plutôt que d'anticiper.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : un range entre 90 et 100 €",
      body: [
        "Une action rebondit trois fois vers 90 € et recule trois fois vers 100 €. Le marché évolue dans un range. Un acheteur près de 90 € place souvent son stop-loss juste sous la zone, car une cassure durable invaliderait le scénario.",
        "Si le prix clôture franchement au-dessus de 100 € avec un volume fort, la zone des 100 € peut devenir un support de repli. Si la cassure échoue et revient sous 100 €, il s'agissait probablement d'un piège.",
      ],
      takeaway: "Les niveaux clés servent surtout à structurer le scénario et le placement du stop-loss.",
    },
    exercise: {
      type: 'choice',
      prompt: "Le prix rebondit plusieurs fois autour de 90 € puis remonte. Comment appelle-t-on cette zone ?",
      options: [
        { id: 'a', label: 'Un support', correct: true, feedback: "Exact : sous le prix, cette zone où les acheteurs réagissent forme un support." },
        { id: 'b', label: 'Une résistance', correct: false, feedback: "Non : une résistance se situe au-dessus du prix et bloque la hausse." },
        { id: 'c', label: 'Un dividende', correct: false, feedback: "Non : le dividende est un versement aux actionnaires, pas un niveau graphique." },
      ],
      explanation: "Un support est une zone située sous le prix où la demande a tendance à reprendre le dessus.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Qu'est-ce qu'une résistance ?",
        options: [
          { id: 'a', label: 'Une zone située au-dessus du prix où les ventes peuvent reprendre' },
          { id: 'b', label: 'Une zone située sous le prix où les achats reprennent' },
          { id: 'c', label: 'Un indicateur calculé sur les volumes' },
        ],
        correctOptionId: 'a',
        explanation: "La résistance est une zone de vendeurs potentiels au-dessus du prix.",
      },
      {
        id: 'q2',
        question: "Un support cassé à la baisse peut-il devenir une résistance ?",
        options: [
          { id: 'a', label: 'Oui, c’est une inversion de rôle fréquente' },
          { id: 'b', label: 'Non, jamais' },
          { id: 'c', label: 'Seulement sur les cryptomonnaies' },
        ],
        correctOptionId: 'a',
        explanation: "Après une cassure, les anciens acheteurs peuvent vendre sur un rebond, transformant l'ancien support en résistance.",
      },
      {
        id: 'q3',
        question: "Comment réduire le risque lié aux fausses cassures ?",
        options: [
          { id: 'a', label: 'Attendre une confirmation (clôture, volume) avant d’agir' },
          { id: 'b', label: 'Augmenter systématiquement la taille de position' },
          { id: 'c', label: 'Supprimer le stop-loss' },
        ],
        correctOptionId: 'a',
        explanation: "Une confirmation aide à distinguer une cassure durable d'un simple mouvement erratique.",
      },
    ],
    summary: [
      "Support et résistance sont des zones de réaction, pas des lignes exactes.",
      "Une zone cassée peut changer de rôle, sans garantie.",
      "Les niveaux clés aident à construire un scénario et à placer un stop-loss.",
    ],
    keyTerms: [
      { term: "Support", definition: "Zone sous le prix où la demande a tendance à soutenir les cours." },
      { term: "Résistance", definition: "Zone au-dessus du prix où l'offre a tendance à faire reculer les cours." },
      { term: "Fausse cassure", definition: "Franchissement bref d'un niveau suivi d'un retour rapide de l'autre côté." },
    ],
    coachPrompt: "Explique-moi les supports et les résistances sur un graphique.",
  },
  {
    id: 'm3-l3',
    moduleId: 'charts',
    title: 'Tendances',
    shortDescription: "Identifier la direction dominante d'un marché sans confondre mouvement et certitude.",
    durationMinutes: 6,
    intro:
      "Une tendance décrit la direction générale d'un prix : haussière, baissière ou neutre. Elle se repère par la succession des sommets et des creux, pas par une impression sur quelques bougies.",
    sections: [
      {
        title: "Sommets et creux successifs",
        body: [
          "Une tendance haussière enchaîne des plus hauts de plus en plus élevés et des plus bas de plus en plus élevés. Une tendance baissière fait l'inverse : plus hauts descendants et plus bas descendants. Quand le prix oscille entre deux bornes sans direction claire, on parle de range ou de marché neutre.",
          "Une tendance peut être comparée à une marée : les vagues montent et descendent, mais le niveau de l'eau monte ou descend progressivement. Les corrections font partie du mouvement.",
        ],
        illustration: "trend",
        illustrationCaption: "Hausse : sommets et creux montants. Baisse : sommets et creux descendants.",
      },
      {
        title: "Suivre la tendance sans la subir",
        body: [
          "Une tendance passée ne garantit pas sa continuation. Plus elle dure, plus une rupture ou une correction devient possible. Les moyennes mobiles et les lignes de tendance sont des outils visuels utiles, mais ils retardent souvent l'information car ils résument des prix passés.",
          "Un débutant a souvent tendance à acheter après une forte hausse, au moment où le risque de correction est élevé, ou à vendre après une forte baisse. Définir à l'avance son scénario et son invalidation limite cet effet.",
        ],
        bullets: [
          "Hausse : creux et sommets de plus en plus hauts.",
          "Baisse : creux et sommets de plus en plus bas.",
          "Range : bornes horizontales, pas de direction dominante.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : reconnaître une tendance haussière",
      body: [
        "Un actif évolue successivement autour de 100 €, 95 €, 110 €, 104 €, 120 € et 112 €. Les creux (95, 104, 112) montent et les sommets (110, 120) montent aussi : la structure est haussière.",
        "Si le prix casse le dernier creux à 112 € et enchaîne un sommet plus bas, la structure haussière est remise en cause. Une seule bougie ne suffit pas : c'est la succession des points qui compte.",
      ],
      takeaway: "La tendance se lit dans la structure des prix, et son invalidation doit être définie à l'avance.",
    },
    exercise: {
      type: 'choice',
      prompt: "Quelle suite de prix illustre une tendance baissière ?",
      options: [
        { id: 'a', label: 'Creux 90, 95, 100 et sommets 100, 105, 110', correct: false, feedback: "Non : sommets et creux montent, c'est une tendance haussière." },
        { id: 'b', label: 'Creux 100, 95, 88 et sommets 110, 104, 97', correct: true, feedback: "Exact : les sommets et les creux sont de plus en plus bas." },
        { id: 'c', label: 'Creux 90, 90, 90 et sommets 100, 100, 100', correct: false, feedback: "Non : le prix oscille entre deux bornes, c'est un range." },
      ],
      explanation: "Une tendance baissière enchaîne des sommets descendants et des creux descendants.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Une tendance haussière se caractérise par :",
        options: [
          { id: 'a', label: 'Des creux et des sommets de plus en plus hauts' },
          { id: 'b', label: 'Des creux et des sommets de plus en plus bas' },
          { id: 'c', label: 'Un prix parfaitement immobile' },
        ],
        correctOptionId: 'a',
        explanation: "La structure haussière est une succession de creux et de sommets ascendants.",
      },
      {
        id: 'q2',
        question: "Que signifie un marché en range ?",
        options: [
          { id: 'a', label: 'Le prix oscille entre un support et une résistance, sans direction dominante' },
          { id: 'b', label: 'Le prix monte tous les jours' },
          { id: 'c', label: 'Le marché est fermé' },
        ],
        correctOptionId: 'a',
        explanation: "Un range est une zone de fluctuation encadrée par des bornes, sans tendance nette.",
      },
      {
        id: 'q3',
        question: "Une tendance passée garantit-elle sa poursuite ?",
        options: [
          { id: 'a', label: 'Oui, tant que le volume augmente' },
          { id: 'b', label: 'Non, elle peut s’essouffler ou s’inverser à tout moment' },
          { id: 'c', label: 'Oui, sur les marchés réglementés uniquement' },
        ],
        correctOptionId: 'b',
        explanation: "Aucune tendance n'est garantie : l'objectif est de gérer un scénario, pas de prédire avec certitude.",
      },
    ],
    summary: [
      "Une tendance se repère par la succession des sommets et des creux.",
      "Un range correspond à une absence de direction dominante.",
      "Suivre une tendance ne supprime pas le risque de retournement.",
    ],
    keyTerms: [
      { term: "Tendance", definition: "Direction générale d'un marché, repérée par la structure des sommets et des creux." },
      { term: "Range", definition: "Zone de fluctuation latérale entre un support et une résistance." },
      { term: "Correction", definition: "Mouvement temporaire contraire à la tendance principale." },
    ],
    coachPrompt: "Comment identifier une tendance sur un graphique ?",
  },
  {
    id: 'm3-l4',
    moduleId: 'charts',
    title: 'Volumes',
    shortDescription: "Utiliser le nombre de transactions pour juger la conviction derrière un mouvement.",
    durationMinutes: 5,
    intro:
      "Le volume correspond à la quantité d'actifs échangés sur une période. Il indique l'activité et la participation des intervenants : un mouvement de prix accompagné d'un gros volume n'a pas la même signification qu'un mouvement dans un marché désert.",
    sections: [
      {
        title: "Le carburant du mouvement",
        body: [
          "Chaque transaction met en face un acheteur et un vendeur. Un volume élevé signifie simplement que beaucoup d'échanges ont eu lieu, pas que le prix va monter. Mais il montre que le mouvement de prix attire l'attention et implique davantage de capitaux.",
          "Une hausse avec des volumes croissants suggère une participation grandissante. Une hausse avec des volumes très faibles peut être fragile : quelques ordres suffisent à faire bouger le prix, et il peut revenir aussi vite.",
        ],
        illustration: "volumes",
        illustrationCaption: "Les barres de volume sont souvent plus hautes lors des cassures et des retournements.",
      },
      {
        title: "Confirmer ou douter",
        body: [
          "Les volumes servent surtout de confirmation. Une cassure de résistance avec un volume nettement supérieur à la moyenne est jugée plus crédible qu'une cassure sans élan. Un pic de volume sur une longue mèche peut signaler une bataille intense et un possible essoufflement.",
          "Le volume est relatif : il faut le comparer à sa propre moyenne récente (par exemple 20 périodes) et au type d'actif. Une cryptomonnaie et une grande action n'ont pas les mêmes ordres de grandeur.",
        ],
        bullets: [
          "Volume élevé = forte participation, pas direction garantie.",
          "Cassure avec volume = signal plus crédible qu'une cassure atone.",
          "Toujours comparer le volume à sa moyenne récente.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : deux cassures différentes",
      body: [
        "Une action casse une résistance à 100 € avec un volume deux fois supérieur à sa moyenne des 20 derniers jours. De nombreux acheteurs ont participé : la cassure paraît solide.",
        "Une autre action casse le même type de niveau avec un volume inférieur à la moitié de sa moyenne. Le mouvement peut n'être dû qu'à quelques ordres ; le risque de fausse cassure est plus élevé.",
      ],
      takeaway: "Le volume aide à évaluer la qualité d'un mouvement, jamais à le prédire.",
    },
    exercise: {
      type: 'choice',
      prompt: "Une action casse un plus haut historique avec un volume trois fois supérieur à sa moyenne. Comment interpréter ce signal ?",
      options: [
        { id: 'a', label: 'Comme une confirmation de forte participation, sans garantie de suite', correct: true, feedback: "Exact : le volume renforce la crédibilité du mouvement, mais ne prédit rien." },
        { id: 'b', label: 'Comme une certitude que le prix va doubler', correct: false, feedback: "Non : aucun indicateur ne garantit une hausse future." },
        { id: 'c', label: 'Comme un signal de vente automatique', correct: false, feedback: "Non : un fort volume n'indique pas à lui seul une direction future." },
      ],
      explanation: "Un volume élevé confirme l'intérêt du marché, sans donner de certitude sur la suite.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que représente le volume ?",
        options: [
          { id: 'a', label: "La quantité d'actifs échangés sur une période" },
          { id: 'b', label: 'Le nombre total d’actions émises par l’entreprise' },
          { id: 'c', label: 'Le montant des dividendes versés' },
        ],
        correctOptionId: 'a',
        explanation: "Le volume compte les échanges réalisés pendant la période affichée.",
      },
      {
        id: 'q2',
        question: "Une cassure de résistance avec un très faible volume est :",
        options: [
          { id: 'a', label: 'Moins crédible qu’une cassure avec un fort volume' },
          { id: 'b', label: 'Plus fiable dans tous les cas' },
          { id: 'c', label: 'Impossible à observer' },
        ],
        correctOptionId: 'a',
        explanation: "Sans participation, une cassure peut n'être due qu'à quelques ordres et se retourner facilement.",
      },
      {
        id: 'q3',
        question: "Comment interpréter un pic de volume ?",
        options: [
          { id: 'a', label: 'Comme une forte activité, à replacer dans le contexte du prix' },
          { id: 'b', label: 'Comme un signal d’achat garanti' },
          { id: 'c', label: 'Comme une erreur du fournisseur de données' },
        ],
        correctOptionId: 'a',
        explanation: "Le volume seul ne dit pas la direction : il faut observer ce que le prix fait simultanément.",
      },
    ],
    summary: [
      "Le volume mesure la quantité échangée sur une période.",
      "Il confirme la participation derrière un mouvement, sans prédire sa direction.",
      "Il s'apprécie par rapport à sa moyenne récente et au contexte de prix.",
    ],
    keyTerms: [
      { term: "Volume", definition: "Quantité d'un actif échangée sur une période donnée." },
      { term: "Pic de volume", definition: "Volume exceptionnellement élevé par rapport aux périodes précédentes." },
      { term: "Confirmation", definition: "Élément supplémentaire qui renforce la crédibilité d'un signal, sans le garantir." },
    ],
    coachPrompt: "Comment utiliser le volume pour analyser un graphique ?",
  },
  {
    id: 'm3-l5',
    moduleId: 'charts',
    title: 'Indicateurs techniques',
    shortDescription: "Comprendre à quoi servent les moyennes mobiles, le RSI et les autres outils dérivés des prix.",
    durationMinutes: 6,
    intro:
      "Un indicateur technique est un calcul effectué à partir des prix et parfois des volumes passés. Il transforme les données en courbes ou en chiffres pour faciliter la lecture. Aucun indicateur ne voit l'avenir : il résume le passé.",
    sections: [
      {
        title: "Quelques familles utiles",
        body: [
          "Les moyennes mobiles lissent les prix sur une durée donnée. Une moyenne mobile simple de 20 jours est la moyenne des 20 dernières clôtures. Quand le prix est au-dessus et que la moyenne monte, on dit souvent que la tendance de court terme est haussière ; c'est une description, pas une prophétie.",
          "Les oscillateurs comme le RSI (Relative Strength Index) comparent la force des hausses et des baisses récentes sur une échelle de 0 à 100. Un RSI très haut est souvent décrit comme un marché « suracheté », très bas comme « survendu ». Cela peut durer longtemps dans une forte tendance.",
        ],
        illustration: "indicators",
        illustrationCaption: "Moyenne mobile (lissée) et RSI (oscillateur) : deux lectures différentes des mêmes prix passés.",
      },
      {
        title: "Éviter le piège de l'empilement",
        body: [
          "Multiplier les indicateurs qui reposent sur les mêmes prix ne diversifie pas l'analyse : ils se confirment souvent les uns les autres par construction. Mieux vaut comprendre un ou deux outils et savoir ce qu'ils mesurent.",
          "Un indicateur peut donner un faux signal, surtout dans un marché en range ou lors d'un mouvement brutal. Il doit être combiné avec la structure du prix, les niveaux clés et une gestion du risque définie à l'avance.",
        ],
        bullets: [
          "Moyenne mobile = lissage de la tendance.",
          "RSI = comparaison des forces haussières et baissières récentes.",
          "Un indicateur décrit le passé et peut se tromper.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : moyenne mobile 20 jours",
      body: [
        "Supposons que les 20 dernières clôtures d'une action totalisent 2 400 €. La moyenne mobile simple vaut 2 400 ÷ 20 = 120 €. Si le prix actuel est à 118 €, il est sous sa moyenne de court terme.",
        "Cela ne signifie pas qu'il va baisser. Si le prix repasse à 123 €, il repasse au-dessus de sa moyenne, mais la moyenne elle-même reste un résumé des jours précédents.",
      ],
      takeaway: "Un indicateur est un outil de description ; la décision et le risque restent sous votre responsabilité.",
    },
    exercise: {
      type: 'choice',
      prompt: "Que signifie un RSI élevé, proche de 80 ?",
      options: [
        { id: 'a', label: 'Les hausses récentes ont été plus fortes que les baisses récentes ; le marché est dit suracheté', correct: true, feedback: "Exact : un RSI élevé indique une domination récente des hausses, sans garantie de baisse." },
        { id: 'b', label: 'Le prix va certainement baisser demain', correct: false, feedback: "Non : un marché suracheté peut rester élevé longtemps." },
        { id: 'c', label: 'L’action ne verse plus de dividende', correct: false, feedback: "Non : le RSI n'a aucun rapport avec la politique de dividende." },
      ],
      explanation: "Un RSI élevé décrit la force relative des hausses récentes. C'est un état, pas une prédiction.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Sur quelles données repose un indicateur technique ?",
        options: [
          { id: 'a', label: 'Sur les prix et volumes passés' },
          { id: 'b', label: 'Sur les résultats futurs des entreprises' },
          { id: 'c', label: 'Sur les décisions futures des banques centrales' },
        ],
        correctOptionId: 'a',
        explanation: "Les indicateurs sont des calculs sur des données passées de marché.",
      },
      {
        id: 'q2',
        question: "Que fait une moyenne mobile ?",
        options: [
          { id: 'a', label: 'Elle lisse les prix sur une période' },
          { id: 'b', label: 'Elle garantit la direction du prix' },
          { id: 'c', label: 'Elle calcule les dividendes' },
        ],
        correctOptionId: 'a',
        explanation: "La moyenne mobile atténue les variations courtes pour faire ressortir une tendance.",
      },
      {
        id: 'q3',
        question: "Pourquoi empiler cinq indicateurs similaires n'améliore-t-il pas forcément l'analyse ?",
        options: [
          { id: 'a', label: 'Parce qu’ils reposent souvent sur les mêmes prix et donnent des signaux redondants' },
          { id: 'b', label: 'Parce que les indicateurs sont interdits en Bourse' },
          { id: 'c', label: 'Parce qu’ils suppriment les frais' },
        ],
        correctOptionId: 'a',
        explanation: "Des indicateurs dérivés des mêmes données ne sont pas indépendants : leur accumulation crée une illusion de confirmation.",
      },
    ],
    summary: [
      "Un indicateur technique est un calcul sur des données passées.",
      "Moyennes mobiles et RSI décrivent tendance et momentum, sans prédire l'avenir.",
      "Mieux vaut comprendre peu d'outils que d'empiler des signaux redondants.",
    ],
    keyTerms: [
      { term: "Indicateur technique", definition: "Calcul dérivé des prix ou volumes passés pour aider à lire le marché." },
      { term: "Moyenne mobile", definition: "Moyenne des N dernières clôtures, recalculée à chaque nouvelle période." },
      { term: "RSI", definition: "Oscillateur de 0 à 100 comparant la force des hausses et des baisses récentes." },
    ],
    coachPrompt: "Explique-moi les indicateurs techniques comme la moyenne mobile et le RSI.",
  },
];
