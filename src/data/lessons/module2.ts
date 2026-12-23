import type { Lesson } from '../../types';

export const MODULE_2_LESSONS: Lesson[] = [
  {
    id: 'm2-l1',
    moduleId: 'basics',
    title: 'Achat et vente',
    shortDescription: "Comprendre ce qui se passe concrètement quand vous ouvrez puis fermez une position.",
    durationMinutes: 6,
    intro:
      "Acheter, c'est ouvrir une position en espérant revendre plus cher. Vendre, c'est clôturer tout ou partie de cette position. Entre les deux, votre résultat dépend du prix, de la quantité et des frais.",
    sections: [
      {
        title: "Ouvrir une position longue",
        body: [
          "Dans TradeLab, la première version simule uniquement les positions longues au comptant : vous achetez d'abord un actif, puis vous le revendez. Vous ne pouvez pas vendre un actif que vous ne détenez pas.",
          "À l'achat, le portefeuille paie le montant de l'opération et les frais simulés. La position apparaît avec une quantité et un prix moyen d'entrée. Le solde disponible diminue du coût total.",
        ],
        illustration: "market-order",
        illustrationCaption: "Achat : le cash diminue, la position augmente. Vente : l'inverse, avec un résultat réalisé.",
      },
      {
        title: "Fermer tout ou partie",
        body: [
          "Quand vous vendez, la quantité vendue sort de la position. Le portefeuille reçoit le produit de la vente diminué des frais. La différence entre ce montant net et le coût de revient de la partie vendue constitue le résultat réalisé.",
          "Une vente partielle clôture seulement une fraction de la position. Le prix moyen d'entrée des actions restantes ne change pas, mais leur coût de revient diminue proportionnellement.",
        ],
        bullets: [
          "Achat = cash qui baisse, position qui augmente.",
          "Vente = position qui baisse, cash qui augmente.",
          "Résultat réalisé = produit net de la vente − coût de revient de la partie vendue.",
        ],
      },
    ],
    example: {
      title: 'Exemple pratique : 10 actions à 25 €',
      body: [
        "Vous achetez 10 actions à 25 €. Le montant brut est de 250 €. Avec 0,10 % de frais simulés, les frais sont de 0,25 € et le coût total ressort à 250,25 €.",
        "Si vous revendez les 10 actions à 30 €, le montant brut est de 300 €, les frais de 0,30 € et le produit net de 299,70 €. Le résultat réalisé est de 299,70 − 250,25 = 49,45 €.",
      ],
      takeaway: "Les frais réduisent le gain et aggravent la perte : il faut en tenir compte dès le départ.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Vous achetez 10 actions à 25 € avec 0,10 % de frais (arrondis au centime). Quel est le coût total de l'achat, frais inclus ?",
      unit: '€',
      answer: 250.25,
      tolerance: 0.02,
      hint: "Montant brut = 10 × 25 = 250 €. Frais = 250 × 0,10 % = 0,25 €.",
      explanation: "250 € + 0,25 € = 250,25 €.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que se passe-t-il sur votre solde disponible lorsque vous achetez un actif ?",
        options: [
          { id: 'a', label: 'Il augmente du montant de l’achat' },
          { id: 'b', label: 'Il diminue du montant de l’achat et des frais' },
          { id: 'c', label: 'Il reste identique' },
        ],
        correctOptionId: 'b',
        explanation: "L'achat immobilise du cash : le solde diminue du coût total, frais inclus.",
      },
      {
        id: 'q2',
        question: "Lors d'une vente partielle, que devient le prix moyen d'entrée de la position restante ?",
        options: [
          { id: 'a', label: 'Il reste inchangé' },
          { id: 'b', label: 'Il est divisé par deux' },
          { id: 'c', label: 'Il devient égal au prix de vente' },
        ],
        correctOptionId: 'a',
        explanation: "Le prix moyen d'entrée ne dépend que des achats. Une vente partielle réduit la quantité et le coût de revient, pas le prix moyen.",
      },
      {
        id: 'q3',
        question: "Qu'est-ce qu'une position longue au comptant ?",
        options: [
          { id: 'a', label: 'Acheter l’actif puis le revendre plus tard, sans effet de levier' },
          { id: 'b', label: 'Vendre un actif que l’on ne détient pas, avec un effet de levier' },
          { id: 'c', label: 'Parier sur la baisse sans immobiliser de capital' },
        ],
        correctOptionId: 'a',
        explanation: "Une position longue au comptant consiste à détenir l'actif acheté ; le résultat dépend de l'écart entre le prix de vente et le prix d'achat.",
      },
    ],
    summary: [
      "Acheter ouvre une position longue ; vendre la clôture en tout ou partie.",
      "Le coût total d'un achat inclut les frais.",
      "Le résultat réalisé se mesure par rapport au coût de revient de la partie vendue.",
    ],
    keyTerms: [
      { term: "Position longue", definition: "Position qui gagne lorsque le prix de l'actif monte, après un achat." },
      { term: "Position au comptant", definition: "Achat ou vente d'un actif payé et livré immédiatement, sans effet de levier." },
      { term: "Résultat réalisé", definition: "Gain ou perte effectivement constaté lors de la clôture totale ou partielle d'une position." },
    ],
    coachPrompt: "Explique-moi la différence entre acheter et vendre une position.",
  },
  {
    id: 'm2-l2',
    moduleId: 'basics',
    title: "Prix d'entrée et prix de sortie",
    shortDescription: "Calculer un résultat et une performance en pourcentage sans se tromper de base.",
    durationMinutes: 6,
    intro:
      "Le prix d'entrée est le prix auquel vous avez acheté. Le prix de sortie est celui auquel vous vendez. Leur écart, multiplié par la quantité, donne le résultat brut. Les frais et la devise viennent ensuite ajuster le résultat réel.",
    sections: [
      {
        title: "De l'écart de prix au résultat",
        body: [
          "Pour une position longue, le résultat brut vaut (prix de sortie − prix d'entrée) × quantité. Si le prix de sortie est supérieur au prix d'entrée, la différence est positive ; sinon, elle est négative.",
          "La performance en pourcentage rapporte ce résultat au montant investi : (prix de sortie − prix d'entrée) ÷ prix d'entrée × 100. Les frais d'achat et de vente réduisent ce pourcentage.",
        ],
        illustration: "chart",
        illustrationCaption: "Le même écart de 10 € ne représente pas la même performance selon que l'actif cote 50 € ou 500 €.",
      },
      {
        title: "Attention aux pourcentages asymétriques",
        body: [
          "Une baisse de 50 % exige une hausse de 100 % pour revenir au point de départ. De la même manière, une hausse de 20 % suivie d'une baisse de 20 % laisse un résultat négatif d'environ 4 %.",
          "C'est pour cette raison qu'il vaut mieux raisonner en montant risqué et en scénarios plutôt qu'en se fiant à la symétrie apparente des pourcentages.",
        ],
        bullets: [
          "Résultat brut = (sortie − entrée) × quantité.",
          "Performance = résultat ÷ montant investi × 100.",
          "Une perte en pourcentage demande une hausse plus forte pour être effacée.",
        ],
      },
    ],
    example: {
      title: 'Exemple pratique : entrée 50 €, sortie 60 €',
      body: [
        "Vous achetez 10 actions à 50 €, soit 500 € investis, puis vous les revendez à 60 €, soit 600 €. Le gain brut est de 100 €.",
        "La performance brute est de 100 ÷ 500 × 100 = 20 %. Avec des frais, le gain net et le pourcentage seraient légèrement inférieurs.",
      ],
      takeaway: "Toujours ramener le gain ou la perte au montant réellement investi.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Vous achetez 10 actions à 50 € et les revendez à 60 €. Quel est le gain brut, hors frais ?",
      unit: '€',
      answer: 100,
      tolerance: 0.01,
      hint: "Gain par action = 60 − 50 = 10 €. Multipliez par 10 actions.",
      explanation: "(60 − 50) × 10 = 100 €.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Un actif passe de 100 € à 80 €. Quelle est sa performance ?",
        options: [
          { id: 'a', label: '−20 %' },
          { id: 'b', label: '−25 %' },
          { id: 'c', label: '+20 %' },
        ],
        correctOptionId: 'a',
        explanation: "(80 − 100) ÷ 100 × 100 = −20 %.",
      },
      {
        id: 'q2',
        question: "Après une baisse de 50 %, quelle hausse faut-il pour revenir au prix initial ?",
        options: [
          { id: 'a', label: '+50 %' },
          { id: 'b', label: '+75 %' },
          { id: 'c', label: '+100 %' },
        ],
        correctOptionId: 'c',
        explanation: "De 100 à 50, puis de 50 à 100 : la hausse est de 50 ÷ 50 = 100 %.",
      },
      {
        id: 'q3',
        question: "Quel est l'effet des frais sur le résultat d'une opération ?",
        options: [
          { id: 'a', label: 'Ils réduisent le gain et aggravent la perte' },
          { id: 'b', label: 'Ils augmentent toujours le gain' },
          { id: 'c', label: 'Ils n’ont aucun effet' },
        ],
        correctOptionId: 'a',
        explanation: "Les frais s'ajoutent au coût d'achat et se déduisent du produit de vente : ils pèsent négativement sur le résultat.",
      },
    ],
    summary: [
      "Le résultat brut se calcule à partir de l'écart entre prix de sortie et prix d'entrée.",
      "La performance en pourcentage se rapporte au montant investi.",
      "Les frais et la conversion de devise modifient le résultat net.",
    ],
    keyTerms: [
      { term: "Prix d'entrée", definition: "Prix auquel une position a été ouverte à l'achat." },
      { term: "Prix de sortie", definition: "Prix auquel tout ou partie d'une position est vendu." },
      { term: "Performance", definition: "Résultat rapporté au montant investi, exprimé en pourcentage." },
    ],
    coachPrompt: "Comment calcule-t-on le résultat et la performance d'une position ?",
  },
  {
    id: 'm2-l3',
    moduleId: 'basics',
    title: 'Ordres au marché',
    shortDescription: "Comprendre l'ordre qui privilégie l'exécution immédiate au prix disponible.",
    durationMinutes: 5,
    intro:
      "Un ordre au marché demande à être exécuté tout de suite, au meilleur prix disponible. C'est simple et rapide, mais le prix exact n'est pas garanti à l'avance lorsque le marché bouge.",
    sections: [
      {
        title: "Exécution immédiate, prix incertain",
        body: [
          "Quand vous envoyez un ordre au marché, il rencontre les ordres opposés déjà présents dans le carnet d'ordres. Si vous achetez, vous prenez les meilleures offres de vente ; si vous vendez, vous prenez les meilleures demandes d'achat.",
          "L'ordre est généralement exécuté immédiatement, mais à un prix qui peut différer de celui affiché quelques instants plus tôt. Cet écart s'appelle le glissement (slippage). Il est plus important quand le marché est peu liquide ou très volatil.",
        ],
        illustration: "market-order",
        illustrationCaption: "Un ordre au marché traverse le spread et prend les meilleures limites disponibles.",
      },
      {
        title: "Quand l'utiliser ?",
        body: [
          "L'ordre au marché est utile quand la priorité est d'entrer ou de sortir sans attendre. C'est aussi le comportement du simulateur TradeLab : l'opération est exécutée au dernier cours disponible, avec un prix d'exécution affiché avant validation.",
          "Le risque principal est de subir un prix moins favorable que prévu. Un ordre au marché ne protège pas contre un mouvement brutal entre l'envoi et l'exécution.",
        ],
        bullets: [
          "Force : exécution rapide.",
          "Limite : prix d'exécution non garanti.",
          "Le spread et la liquidité influencent le prix obtenu.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : un achat en deux temps",
      body: [
        "Une action affiche 100,00 € à l'achat et 100,05 € à la vente. Vous passez un ordre d'achat au marché : il se heurte d'abord au prix de vente de 100,05 €.",
        "Si votre ordre porte sur un grand nombre d'actions, il peut ensuite consommer les niveaux suivants du carnet, par exemple 100,08 € puis 100,10 €. Le prix moyen d'exécution sera supérieur à 100,05 €.",
      ],
      takeaway: "Le prix affiché est le dernier échange ; le prix réellement obtenu dépend des ordres disponibles.",
    },
    exercise: {
      type: 'choice',
      prompt: "Quel est l'inconvénient principal d'un ordre au marché ?",
      options: [
        { id: 'a', label: "Le prix d'exécution n'est pas garanti", correct: true, feedback: "Exact : l'exécution est prioritaire, mais le prix peut glisser." },
        { id: 'b', label: "L'ordre n'est jamais exécuté", correct: false, feedback: "Non : au contraire, il est conçu pour être exécuté rapidement." },
        { id: 'c', label: "Il oblige à attendre la clôture du marché", correct: false, feedback: "Non : un ordre au marché est exécuté dès qu'un ordre opposé est disponible." },
      ],
      explanation: "L'ordre au marché privilégie la certitude d'exécution à la certitude du prix.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que privilégie un ordre au marché ?",
        options: [
          { id: 'a', label: "L'exécution immédiate" },
          { id: 'b', label: 'Un prix maximum garanti' },
          { id: 'c', label: "L'annulation automatique à la clôture" },
        ],
        correctOptionId: 'a',
        explanation: "Un ordre au marché cherche à être exécuté tout de suite au meilleur prix disponible.",
      },
      {
        id: 'q2',
        question: "Comment appelle-t-on l'écart entre le prix attendu et le prix réellement obtenu ?",
        options: [
          { id: 'a', label: 'Le spread' },
          { id: 'b', label: 'Le glissement (slippage)' },
          { id: 'c', label: 'Le dividende' },
        ],
        correctOptionId: 'b',
        explanation: "Le glissement désigne l'écart entre le prix anticipé et le prix d'exécution effectif.",
      },
      {
        id: 'q3',
        question: "Lorsqu'un ordre au marché est exécuté, quel prix obtient-on réellement ?",
        options: [
          { id: 'a', label: 'Le meilleur prix disponible au moment de l’exécution' },
          { id: 'b', label: 'Le prix moyen de la veille' },
          { id: 'c', label: 'Un prix fixé à l’avance par l’acheteur' },
        ],
        correctOptionId: 'a',
        explanation: "Un ordre au marché est exécuté au meilleur prix disponible ; ce prix peut différer de celui affiché juste avant l'envoi si le marché bouge vite.",
      },
    ],
    summary: [
      "Un ordre au marché est exécuté rapidement au meilleur prix disponible.",
      "Le prix d'exécution n'est pas garanti à l'avance.",
      "Le glissement dépend de la liquidité et de la volatilité.",
    ],
    keyTerms: [
      { term: "Ordre au marché", definition: "Ordre d'achat ou de vente exécuté immédiatement au meilleur prix disponible." },
      { term: "Glissement (slippage)", definition: "Écart entre le prix attendu et le prix effectivement obtenu lors de l'exécution." },
      { term: "Spread", definition: "Écart entre le meilleur prix d'achat et le meilleur prix de vente à un instant donné." },
    ],
    coachPrompt: "Explique-moi comment fonctionne un ordre au marché.",
  },
  {
    id: 'm2-l4',
    moduleId: 'basics',
    title: 'Ordres limites',
    shortDescription: "Comprendre comment fixer soi-même un prix maximum d'achat ou minimum de vente.",
    durationMinutes: 5,
    intro:
      "Un ordre limite fixe une condition de prix. Vous acceptez d'acheter jusqu'à un certain prix ou de vendre à partir d'un certain prix. L'ordre n'est exécuté que si le marché atteint votre limite.",
    sections: [
      {
        title: "Fixer sa limite",
        body: [
          "Un ordre d'achat limite à 95 € signifie : « achetez au prix de 95 € ou moins ». Si le marché cote 97 €, l'ordre reste en attente dans le carnet. S'il descend à 95 €, il peut être exécuté.",
          "Un ordre de vente limite à 110 € signifie : « vendez à 110 € ou plus ». Il reste en attente tant que le marché n'atteint pas ce niveau. Dans les deux cas, vous contrôlez le prix, mais pas la certitude d'être exécuté.",
        ],
        illustration: "limit-order",
        illustrationCaption: "Achat limite sous le prix actuel, vente limite au-dessus : l'ordre attend le niveau choisi.",
      },
      {
        title: "Avantage et risque",
        body: [
          "L'ordre limite protège contre un prix défavorable. Il est fréquemment utilisé pour entrer sur un repli ou pour placer un objectif de vente.",
          "En revanche, le marché peut ne jamais atteindre votre limite, ou seulement la toucher brièvement. Vous pouvez aussi être exécuté alors que le prix continue de baisser : un ordre limite n'est pas une garantie que le prix était « le bon ».",
        ],
        bullets: [
          "Achat limite : prix maximum acceptable.",
          "Vente limite : prix minimum acceptable.",
          "Aucune garantie d'exécution.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : attendre 95 €",
      body: [
        "Une action cote 100 €. Vous placez un achat limite à 95 €. Le lendemain, elle recule à 94,80 € : votre ordre est exécuté à 95 € ou mieux, par exemple 94,80 € selon les ordres disponibles.",
        "Si l'action remonte directement à 108 € sans jamais revenir à 95 €, votre ordre reste nonexécuté. Vous n'avez rien perdu, mais vous n'avez pas acheté.",
      ],
      takeaway: "L'ordre limite échange de la certitude d'exécution contre une meilleure maîtrise du prix.",
    },
    exercise: {
      type: 'choice',
      prompt: "Vous voulez acheter une action sans jamais payer plus de 95 €. Quel ordre utiliser ?",
      options: [
        { id: 'a', label: "Un ordre d'achat au marché", correct: false, feedback: "Non : au marché, le prix peut dépasser 95 € si le marché monte." },
        { id: 'b', label: "Un ordre d'achat limite à 95 €", correct: true, feedback: "Exact : il ne sera exécuté qu'à 95 € ou moins." },
        { id: 'c', label: "Un ordre de vente limite à 95 €", correct: false, feedback: "Non : un ordre de vente sert à vendre, pas à acheter." },
      ],
      explanation: "L'ordre d'achat limite fixe le prix maximum que vous acceptez de payer.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Votre ordre d'achat limite à 95 € est-il exécuté si l'action reste à 97 € ?",
        options: [
          { id: 'a', label: 'Oui, immédiatement' },
          { id: 'b', label: 'Non, il reste en attente' },
          { id: 'c', label: 'Oui, à 97 €' },
        ],
        correctOptionId: 'b',
        explanation: "L'ordre limite n'est exécuté que si le marché atteint le prix fixé ou mieux.",
      },
      {
        id: 'q2',
        question: "Quel est l'avantage principal d'un ordre limite par rapport à un ordre au marché ?",
        options: [
          { id: 'a', label: 'Il garantit l’exécution' },
          { id: 'b', label: 'Il permet de contrôler le prix maximum ou minimum accepté' },
          { id: 'c', label: 'Il supprime les frais' },
        ],
        correctOptionId: 'b',
        explanation: "L'ordre limite maîtrise le prix, mais pas la certitude d'être exécuté.",
      },
      {
        id: 'q3',
        question: "Vous placez une vente limite à 110 € alors que l'action cote 100 €. Que se passe-t-il si le cours monte à 112 € ?",
        options: [
          { id: 'a', label: "L'ordre peut être exécuté à 110 € ou mieux" },
          { id: 'b', label: "L'ordre est automatiquement annulé" },
          { id: 'c', label: "L'ordre se transforme en achat" },
        ],
        correctOptionId: 'a',
        explanation: "La vente limite s'exécute dès que le marché atteint 110 € ou plus, donc ici à 110 € ou mieux.",
      },
    ],
    summary: [
      "Un ordre limite fixe un prix maximum d'achat ou minimum de vente.",
      "Il n'est exécuté que si le marché atteint ce niveau.",
      "Il protège le prix mais pas la certitude d'exécution.",
    ],
    keyTerms: [
      { term: "Ordre limite", definition: "Ordre d'achat avec un prix maximum ou de vente avec un prix minimum." },
      { term: "Carnet d'ordres", definition: "Liste des ordres d'achat et de vente en attente sur un marché." },
      { term: "Exécution", definition: "Réalisation effective d'une transaction lorsque deux ordres compatibles se rencontrent." },
    ],
    coachPrompt: "Explique-moi la différence entre un ordre au marché et un ordre limite.",
  },
  {
    id: 'm2-l5',
    moduleId: 'basics',
    title: 'Volatilité',
    shortDescription: "Mesurer l'ampleur des variations d'un prix et comprendre son impact sur le risque.",
    durationMinutes: 6,
    intro:
      "La volatilité décrit l'ampleur et la rapidité des variations d'un prix. Un actif peu volatil bouge lentement ; un actif très volatil peut enchaîner de fortes hausses et de fortes baisses en peu de temps.",
    sections: [
      {
        title: "Une mesure d'ampleur, pas de direction",
        body: [
          "La volatilité ne dit pas si le prix va monter ou descendre : elle mesure l'intensité des mouvements. On l'exprime souvent par l'écart-type des rendements, ou plus simplement par l'amplitude des variations quotidiennes.",
          "Les cryptomonnaies sont généralement plus volatiles que les grandes actions, elles-mêmes souvent plus volatiles que les paires Forex majeures. Cette hiérarchie varie selon les périodes et les actifs.",
        ],
        illustration: "volatility",
        illustrationCaption: "Deux actifs peuvent finir au même niveau : le chemin très agité du second est plus volatil.",
      },
      {
        title: "Conséquences pour le portefeuille",
        body: [
          "Plus un actif est volatil, plus une position de même taille peut produire un gain ou une perte importante en peu de temps. Une volatilité élevée augmente aussi le risque que le prix franchisse un stop-loss avant de revenir dans la direction espérée.",
          "La volatilité n'est pas mauvaise en soi : elle crée des opportunités, mais elle exige de réduire la taille des positions et d'accepter l'incertitude. Une volatilité historiquement faible ne garantit pas qu'elle le restera.",
        ],
        bullets: [
          "Volatilité = amplitude des variations, pas tendance.",
          "Plus elle est forte, plus le risque par position est élevé.",
          "Elle peut augmenter brutalement, notamment lors d'annonces ou de crises.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : 100 € puis deux scénarios",
      body: [
        "Un actif A passe de 100 à 102 € en une journée : variation de +2 %. Un actif B passe de 100 à 92 € puis à 105 € en deux jours : il est beaucoup plus volatil.",
        "À montant investi égal, la position sur B connaît des fluctuations de portefeuille bien plus fortes. Le stop-loss doit donc être adapté à cette agitation, sous peine d'être déclenché par le bruit normal du marché.",
      ],
      takeaway: "Deux actifs peuvent offrir un rendement final proche avec des risques intermédiaires très différents.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Un actif passe de 100 € à 80 €. Quelle est la baisse en pourcentage ?",
      unit: '%',
      answer: 20,
      tolerance: 0.1,
      hint: "Baisse = (80 − 100) ÷ 100 × 100.",
      explanation: "La baisse est de 20 %. Attention : pour revenir de 80 à 100 €, il faudrait une hausse de 25 %, pas de 20 %.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que mesure la volatilité ?",
        options: [
          { id: 'a', label: "L'ampleur des variations d'un prix" },
          { id: 'b', label: 'La direction future du prix' },
          { id: 'c', label: 'Les frais de courtage' },
        ],
        correctOptionId: 'a',
        explanation: "La volatilité mesure l'intensité des mouvements, pas leur direction.",
      },
      {
        id: 'q2',
        question: "À montant investi égal, quel est l'effet d'une volatilité plus élevée ?",
        options: [
          { id: 'a', label: 'Les variations du portefeuille sont plus amples' },
          { id: 'b', label: 'Le risque diminue' },
          { id: 'c', label: 'Le prix ne bouge plus' },
        ],
        correctOptionId: 'a',
        explanation: "Une volatilité plus forte amplifie les mouvements, à la hausse comme à la baisse.",
      },
      {
        id: 'q3',
        question: "Un actif à faible volatilité historique peut-il devenir très volatil ?",
        options: [
          { id: 'a', label: 'Non, jamais' },
          { id: 'b', label: 'Oui, la volatilité peut augmenter rapidement' },
          { id: 'c', label: 'Seulement le week-end' },
        ],
        correctOptionId: 'b',
        explanation: "La volatilité passée n'est pas une garantie pour l'avenir : annonces, crises ou changements de régime peuvent la faire bondir.",
      },
    ],
    summary: [
      "La volatilité mesure l'ampleur des mouvements d'un prix.",
      "Elle ne donne aucune direction ni prédiction.",
      "Une volatilité élevée impose de tenir compte du risque de taille de position et de stop-loss.",
    ],
    keyTerms: [
      { term: "Volatilité", definition: "Amplitude des variations d'un actif sur une période donnée." },
      { term: "Rendement", definition: "Variation en pourcentage de la valeur d'un actif entre deux dates." },
      { term: "Écart-type", definition: "Mesure statistique de la dispersion des rendements autour de leur moyenne." },
    ],
    coachPrompt: "Explique-moi la volatilité et son impact sur le risque.",
  },
];
