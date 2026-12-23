import type { CoachKnowledgeEntry } from './knowledgeCore';

export const BASIC_CHART_ENTRIES: CoachKnowledgeEntry[] = [
  {
    id: 'ordre-marche',
    title: "L'ordre au marché",
    lessonId: 'm2-l3',
    phrases: [
      'ordre au marche',
      'ordre de marche',
      'quest ce quun ordre au marche',
      "qu'est ce qu'un ordre au marche",
      'comment fonctionne un ordre au marche',
      'execution immediate',
    ],
    keywords: ['ordre', 'marche', 'immediat', 'execution'],
    simple:
      "En simple : un ordre au marché est exécuté tout de suite, au meilleur prix disponible. Le prix exact n'est pas garanti à l'avance.",
    facts: [
      "Un ordre au marché demande une exécution immédiate au meilleur prix disponible sur le carnet d'ordres.",
      "Le prix obtenu peut différer de celui affiché juste avant l'envoi : cet écart s'appelle le glissement (slippage).",
      "Le glissement est plus important quand le marché est peu liquide, très volatil ou que l'ordre est volumineux.",
      "Un ordre au marché ne fixe pas de prix : il se contente d'exiger la meilleure exécution possible au moment où il arrive sur le marché.",
    ],
    example:
      "Si l'action affiche 100,00 € à l'achat et 100,05 € à la vente, un ordre d'achat au marché se heurte d'abord à 100,05 €, puis aux niveaux suivants si la quantité est importante.",
    uncertainties: [
      "Le prix d'exécution exact n'est jamais connu avant l'exécution réelle.",
      "Le glissement est difficile à prévoir : il dépend de la liquidité disponible à l'instant exact de l'exécution.",
    ],
    followUps: ["Quelle est la différence avec un ordre limite ?", "Qu'est-ce que le spread ?", "Qu'est-ce que la liquidité ?"],
    termIds: ['ordre-au-marche', 'glissement', 'spread', 'liquidite'],
  },
  {
    id: 'ordre-limite',
    title: "L'ordre limite",
    lessonId: 'm2-l4',
    phrases: [
      'ordre limite',
      'ordre a cours limite',
      'difference entre ordre au marche et ordre limite',
      'difference ordre marche ordre limite',
      'comment fonctionne un ordre limite',
      'achat limite',
      'vente limite',
    ],
    keywords: ['limite', 'ordre', 'cours', 'attente'],
    simple:
      "En simple : un ordre limite fixe un prix maximum pour acheter ou minimum pour vendre. Il n'est exécuté que si le marché atteint ce prix.",
    facts: [
      "Un ordre d'achat limite à 95 € accepte d'acheter à 95 € ou moins. Au-dessus, il reste en attente dans le carnet d'ordres.",
      "Un ordre de vente limite à 110 € accepte de vendre à 110 € ou plus. En dessous, il reste en attente.",
      "L'ordre limite maîtrise le prix, mais pas la certitude d'être exécuté : le marché peut ne jamais atteindre le niveau.",
      "Contrairement à l'ordre au marché, il ne subit pas le glissement défavorable au-delà de sa limite, mais peut manquer le mouvement.",
    ],
    example:
      "Une action cote 100 €. Un achat limite à 95 € est exécuté si le cours descend à 95 € ou moins. S'il monte directement à 108 €, l'ordre reste nonexécuté.",
    uncertainties: [
      "Être exécuté à votre limite ne garantit pas que le prix était le « bon » : le marché peut continuer à baisser.",
      "Un ordre limite reste dans le carnet d'ordres jusqu'à exécution ou annulation, ce qui demande de suivre sa validité.",
    ],
    followUps: ["Qu'est-ce qu'un ordre au marché ?", "Qu'est-ce que le carnet d'ordres ?", "Comment placer un stop-loss ?"],
    termIds: ['ordre-limite', 'carnet-d-ordres', 'ordre-au-marche', 'execution'],
  },
  {
    id: 'volatilite',
    title: 'La volatilité',
    lessonId: 'm2-l5',
    phrases: [
      'volatilite',
      'quest ce que la volatilite',
      "qu'est ce que la volatilite",
      'explique moi la volatilite',
      'amplitude des variations',
    ],
    keywords: ['volatilite', 'volatile', 'variation', 'amplitude', 'risque'],
    simple:
      "En simple : la volatilité mesure à quel point le prix bouge fort. Elle ne dit pas si le prix va monter ou descendre.",
    facts: [
      "La volatilité décrit l'ampleur et la rapidité des variations d'un prix sur une période.",
      "Elle ne donne aucune direction : un actif très volatil peut autant monter fort que baisser fort.",
      "Les cryptomonnaies sont généralement plus volatiles que les grandes actions, elles-mêmes souvent plus volatiles que les paires Forex majeures.",
      "À montant investi égal, une volatilité plus élevée produit des gains et des pertes potentielles plus amples.",
    ],
    example:
      "Un actif qui passe de 100 à 102 € en une journée varie de 2 %. Un autre qui passe de 100 à 92 € puis à 105 € est beaucoup plus volatil, même s'il finit plus haut.",
    steps: [
      "Observer l'amplitude des mouvements récents sans confondre amplitude et tendance.",
      "Réduire la taille de position quand la volatilité augmente, pour garder un risque en euros comparable.",
      "Élargir le stop-loss ou accepter une taille plus petite : un stop trop serré est souvent déclenché par le bruit du marché.",
    ],
    uncertainties: [
      "La volatilité passée ne garantit pas la volatilité future : elle peut augmenter brutalement.",
      "Une volatilité faible peut donner une fausse impression de sécurité.",
    ],
    followUps: ['Comment calculer la taille de ma position ?', "Comment gérer le risque ?", "Qu'est-ce qu'un stop-loss ?"],
    termIds: ['volatilite', 'ecart-type', 'risque-par-operation', 'stop-loss'],
  },
  {
    id: 'chandeliers',
    title: 'Lire les chandeliers japonais',
    lessonId: 'm3-l1',
    phrases: [
      'chandelier japonais',
      'chandeliers japonais',
      'bougie japonaise',
      'bougies japonaises',
      'lire une bougie',
      'lire les bougies',
      'comment lire les chandeliers',
      'chandelier',
      'bougie',
    ],
    keywords: ['chandelier', 'chandeliers', 'bougie', 'bougies', 'meche', 'corps'],
    simple:
      "En simple : un chandelier résume une période avec quatre prix : ouverture, clôture, plus haut et plus bas. Le corps va de l'ouverture à la clôture, les mèches montrent les extrêmes.",
    facts: [
      "Un chandelier japonais représente l'activité d'un actif sur une unité de temps : ouverture, plus haut, plus bas, clôture.",
      "Le corps vert (ou blanc) indique une clôture supérieure à l'ouverture ; le corps rouge (ou noir) indique une clôture inférieure.",
      "Les mèches montrent les prix extrêmes atteints pendant la période. Une longue mèche haute signifie que le prix est monté avant d'être repoussé.",
      "Une bougie isolée ne prédit rien : il faut la replacer dans la tendance, les niveaux clés et le volume.",
    ],
    example:
      "Ouverture 100 €, plus haut 110 €, plus bas 98 €, clôture 108 € : le corps vert mesure 8 € (100 → 108), la mèche haute 2 € et la mèche basse 2 €.",
    uncertainties: [
      "La même forme de bougie peut avoir des significations opposées selon le contexte.",
      "Changer d'unité de temps change l'interprétation : une bougie verte de 5 minutes peut être une simple fluctuation dans une tendance baissière quotidienne.",
    ],
    followUps: ["Qu'est-ce qu'un support ou une résistance ?", "Explique-moi les tendances.", "Comment utiliser le volume ?"],
    termIds: ['chandelier-japonais', 'meche', 'unite-de-temps', 'tendance', 'volume'],
  },
  {
    id: 'support-resistance',
    title: 'Supports et résistances',
    lessonId: 'm3-l2',
    phrases: [
      'support et resistance',
      'supports et resistances',
      'support resistance',
      'quest ce quun support',
      "qu'est ce qu'un support",
      'quest ce quune resistance',
      "qu'est ce qu'une resistance",
      'niveau cle',
      'niveaux cles',
      'fausse cassure',
    ],
    keywords: ['support', 'supports', 'resistance', 'resistances', 'cassure', 'niveau'],
    simple:
      "En simple : un support est une zone sous le prix où les acheteurs ont déjà réagi ; une résistance est une zone au-dessus où les vendeurs ont déjà repris le dessus.",
    facts: [
      "Un support est une zone où le prix a tendance à rebondir sous l'effet de la demande ; une résistance est une zone où il a tendance à reculer sous l'effet de l'offre.",
      "Ce sont des zones, pas des lignes parfaites : plusieurs touches proches comptent souvent plus qu'un niveau exact au centime.",
      "Une résistance cassée à la hausse peut devenir un support, et inversement. Ce changement de rôle n'est jamais automatique.",
      "Une cassure accompagnée d'un volume élevé est généralement jugée plus crédible qu'une cassure atone.",
    ],
    example:
      "Si une action rebondit trois fois vers 90 € puis recule trois fois vers 100 €, elle évolue dans un range. Un stop-loss se place souvent juste sous le support, car sa cassure invaliderait le scénario.",
    steps: [
      "Repérer les plus hauts et plus bas significatifs sur plusieurs unités de temps.",
      "Tracer une zone autour de chaque niveau plutôt qu'un trait unique.",
      "Attendre une confirmation (clôture, volume) avant de considérer une cassure comme acquise.",
      "Placer l'invalidation du scénario de l'autre côté de la zone.",
    ],
    uncertainties: [
      "Les niveaux échouent régulièrement, surtout lors d'annonces ou de mouvements de panique.",
      "Une fausse cassure peut piéger les acheteurs ou vendeurs qui ont anticipé trop vite.",
    ],
    followUps: ["Explique-moi les tendances.", "Qu'est-ce que le volume ?", "À quoi sert un stop-loss ?"],
    termIds: ['support', 'resistance', 'fausse-cassure', 'volume', 'range'],
  },
];
