import type { Lesson } from '../../types';

export const MODULE_1_LESSONS: Lesson[] = [
  {
    id: 'm1-l1',
    moduleId: 'markets',
    title: "Qu'est-ce qu'une action ?",
    shortDescription: "Découvrir ce que représente une part d'entreprise et d'où vient son prix.",
    durationMinutes: 6,
    intro:
      "Une action est une part de propriété d'une entreprise. En acheter, c'est devenir copropriétaire d'une petite fraction de cette société. Comprendre cela aide à lire un cours sans le confondre avec un simple numéro qui monte ou descend.",
    sections: [
      {
        title: "Une part d'entreprise",
        body: [
          "Lorsqu'une entreprise a besoin de capitaux, elle peut ouvrir son capital en Bourse. Chaque action représente une fraction égale de ce capital. Si une société émet 1 000 actions et que vous en détenez 10, vous possédez 1 % de l'entreprise.",
          "Cette part donne certains droits : voter aux assemblées générales et recevoir, si l'entreprise le décide, une partie des bénéfices appelée dividende. En contrepartie, vous supportez aussi les risques de l'entreprise.",
        ],
        illustration: "shares",
        illustrationCaption: "Une action = une fraction du capital. Le prix varie selon l'offre et la demande.",
      },
      {
        title: "D'où vient le prix ?",
        body: [
          "Le cours d'une action se forme quand des acheteurs et des vendeurs se rencontrent sur un marché organisé, comme Euronext ou le Nasdaq. Si les acheteurs sont plus pressés que les vendeurs, le prix monte ; dans le cas inverse, il baisse.",
          "Les investisseurs analysent les résultats, les perspectives, le niveau des taux ou encore le contexte économique. Mais aucun de ces éléments ne donne une certitude : le prix reflète surtout les attentes du moment.",
        ],
        bullets: [
          "Le prix peut monter ou baisser, parfois très vite.",
          "Une entreprise rentable peut voir son action baisser si ses résultats déçoivent les attentes.",
          "Une action ne garantit ni dividende ni gain en capital.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : 10 actions Apple",
      body: [
        "Imaginons une action Apple affichée à 230 $. Vous achetez 10 actions : le montant brut est de 2 300 $, auquel s'ajoutent d'éventuels frais de courtage.",
        "Si le cours monte à 240 $, la position vaut 2 400 $, soit un gain brut de 100 $ avant frais. S'il descend à 220 $, elle vaut 2 200 $, soit une perte brute de 100 $.",
      ],
      takeaway: "Le résultat dépend du prix de sortie, du prix d'entrée, de la quantité et des frais.",
    },
    exercise: {
      type: 'choice',
      prompt: "Vous détenez 5 actions d'une entreprise qui en a émis 500. Quelle part du capital détenez-vous ?",
      options: [
        { id: 'a', label: '5 %', correct: false, feedback: "Non : 5 actions sur 500 représentent 5 ÷ 500 = 0,01, soit 1 %." },
        { id: 'b', label: '1 %', correct: true, feedback: "Exact : 5 ÷ 500 = 0,01, donc 1 % du capital." },
        { id: 'c', label: '0,5 %', correct: false, feedback: "Non : 0,5 % correspondrait à 2,5 actions sur 500." },
      ],
      explanation: "La part détenue se calcule en divisant le nombre d'actions détenues par le nombre total d'actions émises.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Que signifie posséder une action ?",
        options: [
          { id: 'a', label: 'Prêter de l’argent à une entreprise' },
          { id: 'b', label: 'Détenir une fraction du capital de l’entreprise' },
          { id: 'c', label: 'Garantir un rendement fixe chaque année' },
        ],
        correctOptionId: 'b',
        explanation: "Une action est une part de propriété. Un prêt rémunéré correspond plutôt à une obligation.",
      },
      {
        id: 'q2',
        question: "Qu'est-ce qui fait principalement varier le cours d'une action en Bourse ?",
        options: [
          { id: 'a', label: 'La rencontre entre l’offre et la demande d’actions' },
          { id: 'b', label: 'Un prix fixé une fois pour toutes par l’entreprise' },
          { id: 'c', label: 'Le nombre de salariés uniquement' },
        ],
        correctOptionId: 'a',
        explanation: "Le cours se forme en continu selon les ordres d'achat et de vente et les attentes des participants.",
      },
      {
        id: 'q3',
        question: "Une action peut-elle garantir un gain ?",
        options: [
          { id: 'a', label: 'Oui, si l’entreprise est rentable' },
          { id: 'b', label: 'Oui, sur une longue période' },
          { id: 'c', label: 'Non, aucun gain n’est garanti' },
        ],
        correctOptionId: 'c',
        explanation: "Même une entreprise solide peut voir son cours baisser. Aucun rendement n'est garanti.",
      },
    ],
    summary: [
      "Une action est une fraction du capital d'une entreprise.",
      "Le prix se forme par la rencontre de l'offre et de la demande.",
      "Le résultat dépend du prix d'entrée, du prix de sortie, de la quantité et des frais.",
    ],
    keyTerms: [
      { term: "Action", definition: "Titre de propriété représentant une fraction du capital d'une entreprise." },
      { term: "Dividende", definition: "Part du bénéfice qu'une entreprise peut décider de verser à ses actionnaires." },
      { term: "Capitalisation", definition: "Valeur totale d'une entreprise en Bourse : cours de l'action multiplié par le nombre d'actions." },
    ],
    coachPrompt: "Explique-moi simplement ce qu'est une action en Bourse.",
  },
  {
    id: 'm1-l2',
    moduleId: 'markets',
    title: "Qu'est-ce qu'une cryptomonnaie ?",
    shortDescription: "Comprendre les actifs numériques, leur utilité et leur forte volatilité.",
    durationMinutes: 6,
    intro:
      "Une cryptomonnaie est un actif numérique dont la circulation et les transactions reposent sur une blockchain. Contrairement à une action, elle ne représente pas une part d'entreprise. Son prix peut varier très fortement.",
    sections: [
      {
        title: "Un registre partagé",
        body: [
          "Une blockchain est un registre informatique partagé entre de nombreux participants. Les transactions y sont regroupées en blocs liés les uns aux autres, ce qui rend leur modification difficile.",
          "Le Bitcoin est une monnaie numérique décentralisée, conçue pour permettre des transferts de valeur directs entre utilisateurs sans intermédiaire bancaire. D'autres réseaux, comme Ethereum, ajoutent la possibilité d'exécuter des programmes appelés contrats intelligents.",
        ],
        illustration: "crypto",
        illustrationCaption: "Un réseau de nœuds partage un registre : chaque transaction est vérifiée par le réseau.",
      },
      {
        title: "Pourquoi le prix est-il si volatil ?",
        body: [
          "Le marché des cryptomonnaies fonctionne 24 heures sur 24, sept jours sur sept. Il est accessible à de nombreux particuliers, parfois très jeunes, et ne dépend d'aucune banque centrale.",
          "La valeur d'un jeton dépend de l'offre, de la demande et de la confiance des participants. Les annonces réglementaires, les faillites de plateformes ou les mouvements de grands détenteurs peuvent provoquer des variations brutales.",
        ],
        bullets: [
          "Pas de dividende ni de bénéfice d'entreprise à analyser comme pour une action.",
          "Risques spécifiques : volatilité, sécurité des clés, plateformes, réglementation.",
          "Les performances passées ne disent rien des performances futures.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : un achat de 0,01 BTC",
      body: [
        "Si le Bitcoin vaut 80 000 $ et que vous achetez 0,01 BTC, le montant brut est de 800 $. Une variation de 10 % du cours représente environ 80 $, soit 10 % de votre mise.",
        "Comme le Bitcoin peut facilement varier de plusieurs pourcents en une journée, une position même modeste peut peser fortement sur un petit portefeuille.",
      ],
      takeaway: "La taille de la position compte autant que le prix : une variation en pourcentage s'applique à toute la mise.",
    },
    exercise: {
      type: 'choice',
      prompt: "Quelle affirmation décrit le mieux une cryptomonnaie comme le Bitcoin ?",
      options: [
        { id: 'a', label: "Une part du capital d'une banque centrale", correct: false, feedback: "Non : une cryptomonnaie n'est pas émise par une banque centrale et ne représente pas une part de capital." },
        { id: 'b', label: "Un actif numérique enregistré sur un registre partagé", correct: true, feedback: "Exact : sa circulation repose sur une blockchain, un registre partagé." },
        { id: 'c', label: "Un placement garanti par un dépôt bancaire", correct: false, feedback: "Non : aucune garantie de ce type n'est attachée au Bitcoin." },
      ],
      explanation: "Une cryptomonnaie est un actif numérique dont les transferts sont inscrits dans une blockchain.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Une cryptomonnaie représente-t-elle une part d'entreprise ?",
        options: [
          { id: 'a', label: 'Oui, comme une action' },
          { id: 'b', label: 'Non, c’est un actif numérique distinct' },
          { id: 'c', label: 'Seulement pour Ethereum' },
        ],
        correctOptionId: 'b',
        explanation: "Une cryptomonnaie ne donne pas de droit sur les bénéfices d'une entreprise, contrairement à une action.",
      },
      {
        id: 'q2',
        question: "Pourquoi les cryptomonnaies sont-elles souvent considérées comme risquées ?",
        options: [
          { id: 'a', label: 'Parce que leur prix peut varier fortement et que leur cadre diffère selon les pays' },
          { id: 'b', label: 'Parce que leur prix est fixé par les banques centrales' },
          { id: 'c', label: 'Parce qu’elles ne sont jamais échangeables' },
        ],
        correctOptionId: 'a',
        explanation: "Volatilité élevée, risques techniques et cadre réglementaire variable expliquent ce niveau de risque.",
      },
      {
        id: 'q3',
        question: "Que signifie « volatilité élevée » pour un actif ?",
        options: [
          { id: 'a', label: 'Son prix bouge peu' },
          { id: 'b', label: 'Son prix peut varier fortement sur de courtes périodes' },
          { id: 'c', label: 'Son rendement est garanti' },
        ],
        correctOptionId: 'b',
        explanation: "La volatilité mesure l'ampleur des variations de prix. Plus elle est élevée, plus les mouvements sont importants.",
      },
    ],
    summary: [
      "Une cryptomonnaie est un actif numérique inscrit sur une blockchain.",
      "Elle ne représente pas une part d'entreprise et ne verse pas de dividende.",
      "Sa volatilité peut amplifier rapidement les gains comme les pertes.",
    ],
    keyTerms: [
      { term: "Blockchain", definition: "Registre numérique partagé où les transactions sont enregistrées en blocs chaînés." },
      { term: "Volatilité", definition: "Amplitude des variations du prix d'un actif sur une période donnée." },
      { term: "Contrat intelligent", definition: "Programme exécuté automatiquement sur une blockchain lorsque des conditions sont remplies." },
    ],
    coachPrompt: "Explique-moi ce qu'est une cryptomonnaie et pourquoi elle est volatile.",
  },
  {
    id: 'm1-l3',
    moduleId: 'markets',
    title: "Qu'est-ce que le Forex ?",
    shortDescription: "Comprendre le marché des devises et la lecture d'une paire de change.",
    durationMinutes: 6,
    intro:
      "Le Forex (foreign exchange) est le marché mondial des devises. On y échange une monnaie contre une autre, 24 heures sur 24 du lundi au vendredi. C'est le marché financier le plus liquide au monde.",
    sections: [
      {
        title: "Lire une paire de devises",
        body: [
          "Une paire s'écrit toujours avec deux devises : EUR/USD, GBP/USD ou USD/JPY. La première est la devise de base, la seconde la devise de cotation. Le prix indique combien d'unités de la seconde il faut pour obtenir une unité de la première.",
          "Par exemple, si EUR/USD vaut 1,0850, il faut 1,0850 dollar pour acheter 1 euro. Si le cours monte à 1,1000, l'euro s'est apprécié face au dollar ; s'il baisse, l'euro s'est déprécié.",
        ],
        illustration: "forex",
        illustrationCaption: "EUR/USD = 1,0850 signifie que 1 euro vaut 1,0850 dollar américain.",
      },
      {
        title: "Ce qui fait bouger les devises",
        body: [
          "Les taux d'intérêt décidés par les banques centrales, l'inflation, la croissance et les échanges commerciaux influencent la demande de chaque monnaie. Les périodes de tension peuvent aussi pousser les investisseurs vers certaines devises considérées comme plus sûres.",
          "Dans TradeLab, les paires Forex sont disponibles pour le suivi et pour convertir les positions. Leur simulation d'achat/vente n'est pas activée dans cette version : il n'y a ni effet de levier ni contrat CFD simulé.",
        ],
        bullets: [
          "Le Forex se négocie en continu en semaine.",
          "Les variations quotidiennes sont généralement plus faibles que pour les cryptomonnaies, mais l'effet de levier peut amplifier le risque.",
          "Les paires sont aussi utiles pour convertir la valeur d'un portefeuille libellé dans une autre devise.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : convertir 100 euros",
      body: [
        "Avec un cours EUR/USD de 1,10, 100 euros valent 110 dollars. Si le cours passe à 1,08, les mêmes 100 euros valent 108 dollars.",
        "Pour un portefeuille en euros qui détient une action américaine cotée en dollars, la conversion dollar/euro intervient donc aussi dans la valeur de la position.",
      ],
      takeaway: "Une paire de change exprime toujours le prix d'une devise en une autre.",
    },
    exercise: {
      type: 'numeric',
      prompt: "Si 1 EUR vaut 1,10 USD, combien de dollars valent 100 EUR ?",
      unit: 'USD',
      answer: 110,
      tolerance: 0.01,
      hint: "Multipliez le montant en euros par le cours de la paire EUR/USD.",
      explanation: "100 × 1,10 = 110 USD.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Dans la paire EUR/USD, quelle est la devise de base ?",
        options: [
          { id: 'a', label: 'L’euro' },
          { id: 'b', label: 'Le dollar américain' },
          { id: 'c', label: 'Les deux à parts égales' },
        ],
        correctOptionId: 'a',
        explanation: "La devise écrite en premier, ici l'euro, est la devise de base.",
      },
      {
        id: 'q2',
        question: "Si EUR/USD passe de 1,0850 à 1,1000, que s'est-il passé ?",
        options: [
          { id: 'a', label: 'L’euro s’est apprécié face au dollar' },
          { id: 'b', label: 'L’euro s’est déprécié face au dollar' },
          { id: 'c', label: 'Le dollar s’est apprécié face à l’euro' },
        ],
        correctOptionId: 'a',
        explanation: "Il faut plus de dollars pour acheter un euro : l'euro s'est donc apprécié.",
      },
      {
        id: 'q3',
        question: "Quand le marché Forex est-il ouvert ?",
        options: [
          { id: 'a', label: 'Du lundi au vendredi, 24 heures sur 24' },
          { id: 'b', label: 'Uniquement à l’ouverture de Wall Street' },
          { id: 'c', label: 'Le week-end uniquement' },
        ],
        correctOptionId: 'a',
        explanation: "Le Forex fonctionne en continu du lundi au vendredi, grâce aux différentes places financières mondiales.",
      },
    ],
    summary: [
      "Le Forex est le marché des échanges de devises.",
      "Une paire indique combien de la devise cotée vaut une unité de la devise de base.",
      "Dans TradeLab, le Forex est suivi et sert aux conversions, mais n'est pas simulé à l'achat/vente.",
    ],
    keyTerms: [
      { term: "Forex", definition: "Marché mondial des changes où s'échangent les devises." },
      { term: "Devise de base", definition: "Première devise d'une paire ; sa valeur est exprimée dans la seconde devise." },
      { term: "Liquidité", definition: "Facilité à acheter ou vendre un actif sans faire fortement bouger son prix." },
    ],
    coachPrompt: "Explique-moi le fonctionnement du Forex.",
  },
  {
    id: 'm1-l4',
    moduleId: 'markets',
    title: "Qu'est-ce qu'un indice ?",
    shortDescription: "Comprendre comment un indice résume la performance d'un groupe d'actions.",
    durationMinutes: 5,
    intro:
      "Un indice boursier est une mesure chiffrée de la performance d'un groupe d'actions. Le CAC 40, le S&P 500 ou le Nasdaq 100 ne sont pas des actions : ce sont des panneaux de signalisation qui indiquent la tendance générale d'un marché.",
    sections: [
      {
        title: "Un thermomètre du marché",
        body: [
          "Un indice rassemble des entreprises selon des règles précises : taille, secteur, pays ou marché de cotation. Sa valeur est calculée à partir des cours de ses composants, selon une méthode de pondération.",
          "Le CAC 40 regroupe 40 grandes entreprises françaises ; le S&P 500 suit environ 500 grandes sociétés américaines ; le Nasdaq 100 est composé des 100 plus grandes entreprises non financières cotées au Nasdaq, très orienté technologie.",
        ],
        illustration: "indices",
        illustrationCaption: "Un indice agrège plusieurs actions pour donner une vue d'ensemble du marché.",
      },
      {
        title: "Comment l'utiliser sans se tromper",
        body: [
          "Un indice qui monte signifie que ses composants ont globalement progressé, pas que toutes les entreprises ont monté. Un indice concentré sur la technologie peut évoluer très différemment d'un indice plus diversifié.",
          "On ne peut pas acheter un indice directement. On peut en revanche suivre son niveau ou, dans la vie réelle, investir via des ETF ou des produits dérivés. TradeLab affiche les indices pour l'observation ; leur simulation n'est pas activée.",
        ],
        bullets: [
          "Un indice résume un marché, il ne représente pas une entreprise unique.",
          "La pondération influence fortement son évolution.",
          "Les contrats à terme et CFD sur indices ne sont pas simulés dans TradeLab.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : un indice à trois actions",
      body: [
        "Imaginons un indice composé de trois actions de même poids. L'action A gagne 10 %, l'action B gagne 2 % et l'action C perd 4 %. La variation moyenne de l'indice est de (10 + 2 − 4) ÷ 3 = +2,67 %.",
        "Un indice pondéré par la capitalisation donnerait un résultat différent si les entreprises n'ont pas la même taille.",
      ],
      takeaway: "La variation d'un indice dépend des cours de ses composants et de leur poids dans le calcul.",
    },
    exercise: {
      type: 'choice',
      prompt: "Le CAC 40 progresse de 1 %. Que peut-on en conclure ?",
      options: [
        { id: 'a', label: 'Les 40 entreprises ont toutes gagné 1 %', correct: false, feedback: "Non : certaines peuvent avoir baissé. L'indice est une moyenne pondérée." },
        { id: 'b', label: 'La performance d’ensemble des composants est positive', correct: true, feedback: "Exact : l'indice résume la tendance globale de ses composants." },
        { id: 'c', label: 'Un ETF sur le CAC 40 a forcément gagné exactement 1 %', correct: false, feedback: "Non : un ETF cherche à répliquer l'indice, avec des écarts possibles liés aux frais et au suivi." },
      ],
      explanation: "Un indice reflète une tendance agrégée : les composants peuvent évoluer de façon très différente.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Qu'est-ce que le S&P 500 ?",
        options: [
          { id: 'a', label: 'Une entreprise américaine' },
          { id: 'b', label: 'Un indice regroupant environ 500 grandes entreprises américaines' },
          { id: 'c', label: 'Une cryptomonnaie' },
        ],
        correctOptionId: 'b',
        explanation: "Le S&P 500 est un indice boursier américain composé d'environ 500 grandes sociétés.",
      },
      {
        id: 'q2',
        question: "Le Nasdaq 100 est particulièrement exposé à quel secteur ?",
        options: [
          { id: 'a', label: 'La technologie' },
          { id: 'b', label: 'L’agriculture' },
          { id: 'c', label: 'L’immobilier résidentiel' },
        ],
        correctOptionId: 'a',
        explanation: "Le Nasdaq 100 est dominé par les grandes entreprises technologiques.",
      },
      {
        id: 'q3',
        question: "Peut-on acheter un indice directement, comme une action ?",
        options: [
          { id: 'a', label: 'Oui, chaque indice est une action' },
          { id: 'b', label: 'Non : on le suit ou on investit via des produits qui le répliquent' },
          { id: 'c', label: 'Oui, mais seulement le week-end' },
        ],
        correctOptionId: 'b',
        explanation: "Un indice est une mesure statistique. On peut l'investir indirectement via des ETF ou des produits dérivés.",
      },
    ],
    summary: [
      "Un indice mesure la performance d'un groupe d'actions.",
      "Sa pondération et sa composition déterminent son comportement.",
      "Les indices sont affichés pour le suivi, sans simulation d'achat/vente dans TradeLab.",
    ],
    keyTerms: [
      { term: "Indice boursier", definition: "Mesure de la performance d'un panier d'actions selon des règles de composition et de pondération." },
      { term: "ETF", definition: "Fonds négocié en Bourse qui cherche généralement à répliquer un indice." },
      { term: "Pondération", definition: "Poids attribué à chaque composant dans le calcul d'un indice." },
    ],
    coachPrompt: "Explique-moi ce qu'est un indice boursier comme le CAC 40 ou le S&P 500.",
  },
  {
    id: 'm1-l5',
    moduleId: 'markets',
    title: "Qu'est-ce qu'une matière première ?",
    shortDescription: "Découvrir l'or, le pétrole et les autres ressources échangées sur les marchés.",
    durationMinutes: 5,
    intro:
      "Une matière première (ou commodity) est une ressource de base non transformée : métaux, énergie, produits agricoles. Elle s'échange sur des marchés spécialisés, souvent via des contrats standardisés.",
    sections: [
      {
        title: "Des ressources physiques, des contrats financiers",
        body: [
          "L'or, l'argent, le pétrole brut WTI ou le gaz naturel sont des matières premières. Leur prix dépend de l'offre disponible, de la demande industrielle, des stocks, du coût de transport et du contexte géopolitique.",
          "La plupart des investisseurs n'achètent pas un baril livré chez eux : ils utilisent des contrats à terme (futures), des ETF adossés au métal ou des dérivés. Ces produits comportent des mécanismes spécifiques (échéances, roll, stockage) qu'il faut comprendre avant toute exposition.",
        ],
        illustration: "commodities",
        illustrationCaption: "Métaux, énergie et produits agricoles : des marchés sensibles à l'offre et à la demande physiques.",
      },
      {
        title: "Pourquoi les regarder ?",
        body: [
          "Les matières premières sont souvent étudiées comme indicateurs de tension sur l'économie : un pétrole cher peut renchérir les coûts de production, l'or est parfois recherché en période d'incertitude.",
          "Ce rôle d'indicateur n'en fait pas un placement sûr. Les prix peuvent être très volatils et dépendre d'événements imprévisibles. Dans TradeLab, ces actifs sont disponibles pour le suivi ; leur simulation n'est pas activée dans cette version.",
        ],
      },
    ],
    example: {
      title: "Exemple pratique : l'or en once troy",
      body: [
        "L'or se cote traditionnellement par once troy, soit environ 31,1 grammes. Si l'once vaut 2 600 $ et passe à 2 730 $, elle a progressé d'environ 5 %.",
        "À l'inverse, une baisse de 5 % ramène le prix autour de 2 470 $. Le pourcentage se calcule toujours par rapport au prix de départ.",
      ],
      takeaway: "Le prix d'une matière première dépend de facteurs physiques et macroéconomiques difficiles à prévoir.",
    },
    exercise: {
      type: 'choice',
      prompt: "Lequel de ces éléments est une matière première ?",
      options: [
        { id: 'a', label: "L'once d'or", correct: true, feedback: "Exact : l'or est un métal précieux, matière première cotée sur les marchés." },
        { id: 'b', label: "L'action Apple", correct: false, feedback: "Non : une action représente une part d'entreprise." },
        { id: 'c', label: "L'euro", correct: false, feedback: "Non : l'euro est une devise, échangée sur le Forex." },
      ],
      explanation: "Les matières premières sont des ressources de base : métaux, énergie, produits agricoles.",
    },
    quiz: [
      {
        id: 'q1',
        question: "Qu'est-ce qui influence le prix du pétrole brut ?",
        options: [
          { id: 'a', label: 'Uniquement le nombre d’entreprises cotées' },
          { id: 'b', label: 'L’offre, la demande, les stocks et le contexte géopolitique' },
          { id: 'c', label: 'Uniquement le niveau du CAC 40' },
        ],
        correctOptionId: 'b',
        explanation: "Le pétrole dépend de facteurs physiques et géopolitiques : production, consommation, stocks, tensions, etc.",
      },
      {
        id: 'q2',
        question: "Comment les investisseurs s'exposent-ils souvent à l'or sans détenir de lingots ?",
        options: [
          { id: 'a', label: 'Via des contrats à terme ou des ETF adossés à l’or' },
          { id: 'b', label: 'En achetant des actions Apple' },
          { id: 'c', label: 'En ouvrant un compte bancaire rémunéré' },
        ],
        correctOptionId: 'a',
        explanation: "Futures, ETF et autres produits financiers permettent une exposition sans stockage physique.",
      },
      {
        id: 'q3',
        question: "Que prévoit un contrat à terme (future) sur une matière première ?",
        options: [
          { id: 'a', label: 'Un accord standardisé d’achat ou de vente à une date et un prix fixés' },
          { id: 'b', label: 'Un prêt bancaire remboursable à tout moment' },
          { id: 'c', label: 'Une action donnant droit à un dividende' },
        ],
        correctOptionId: 'a',
        explanation: "Le contrat à terme fixe dès aujourd'hui le prix et la date de livraison d'une matière première ; il sert à se couvrir ou à spéculer.",
      },
    ],
    summary: [
      "Une matière première est une ressource de base : métaux, énergie, produits agricoles.",
      "Son prix dépend de facteurs physiques, économiques et géopolitiques.",
      "Les matières premières se négocient au comptant ou via des contrats à terme standardisés.",
    ],
    keyTerms: [
      { term: "Matière première", definition: "Ressource de base non transformée échangée sur les marchés mondiaux." },
      { term: "Contrat à terme (future)", definition: "Contrat standardisé d'achat ou de vente d'un actif à une date et un prix fixés." },
      { term: "Once troy", definition: "Unité de masse utilisée pour les métaux précieux, valant environ 31,1 grammes." },
    ],
    coachPrompt: "Explique-moi ce qu'est une matière première et comment elle se négocie.",
  },
];
