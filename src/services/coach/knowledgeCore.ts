// Base de connaissances pédagogiques locale de TradeCoach.
// Chaque réponse distingue explicitement les faits, les hypothèses et les incertitudes.

export interface CoachKnowledgeEntry {
  id: string;
  title: string;
  lessonId?: string | null;
  phrases: string[];
  keywords: string[];
  /** Explication simplifiée affichée pour le niveau débutant. */
  simple?: string;
  /** Complément affiché pour le niveau avancé. */
  advanced?: string;
  facts: string[];
  example?: string;
  steps?: string[];
  hypotheses?: string[];
  uncertainties: string[];
  followUps: string[];
  termIds: string[];
}

export const CORE_ENTRIES: CoachKnowledgeEntry[] = [
  {
    id: 'forex',
    title: 'Le fonctionnement du Forex',
    lessonId: 'm1-l3',
    phrases: [
      'fonctionnement du forex',
      "qu'est ce que le forex",
      'quest ce que le forex',
      'explique moi le forex',
      'marche des devises',
      'marche du forex',
      'paires de devises',
      'change de devises',
      'forex',
    ],
    keywords: ['forex', 'devise', 'devises', 'eur/usd', 'gbp/usd', 'usd/jpy', 'paire', 'change'],
    simple:
      "En simple : le Forex est le marché où l'on échange une monnaie contre une autre, comme des euros contre des dollars.",
    facts: [
      "Le Forex (foreign exchange) est le marché mondial des devises. Il fonctionne en continu du lundi au vendredi, grâce aux places financières réparties sur plusieurs fuseaux horaires.",
      "Une paire s'écrit avec une devise de base puis une devise de cotation : EUR/USD à 1,0850 signifie que 1 euro vaut 1,0850 dollar américain.",
      "Les cours des devises réagissent notamment aux taux d'intérêt des banques centrales, à l'inflation, à la croissance et aux flux commerciaux.",
      "Dans TradeLab, les paires Forex servent au suivi et à la conversion des portefeuilles. Leur achat/vente n'est pas simulé dans cette version.",
    ],
    example:
      "Si EUR/USD passe de 1,0850 à 1,1000, l'euro s'est apprécié face au dollar : il faut davantage de dollars pour acheter un euro.",
    steps: [
      "Repérer la devise de base (la première) et la devise de cotation (la seconde).",
      "Lire le prix comme le nombre d'unités de la seconde devise nécessaire pour une unité de la première.",
      "Identifier le facteur susceptible de modifier la demande pour l'une des deux devises.",
    ],
    uncertainties: [
      "Aucun raisonnement ne permet de connaître à l'avance la direction future d'une paire.",
      "Le Forex réel se négocie souvent avec effet de levier, ce qui amplifie fortement les pertes ; ce mécanisme n'est pas simulé dans TradeLab.",
    ],
    followUps: ['Quelle est la différence entre une action et un ETF ?', "Qu'est-ce que le spread ?", 'Comment fonctionne la conversion de devise ?'],
    termIds: ['forex', 'devise-de-base', 'spread', 'conversion-de-devise'],
  },
  {
    id: 'action-vs-etf',
    title: "Action ou ETF : quelles différences ?",
    lessonId: 'm1-l1',
    phrases: [
      'difference entre une action et un etf',
      'difference entre action et etf',
      'action ou etf',
      'action et etf',
      "qu'est ce qu'un etf",
      'quest ce quun etf',
      "c'est quoi un etf",
      'cest quoi un etf',
      'explique moi les etf',
      'etf',
    ],
    keywords: ['action', 'actions', 'etf', 'fonds', 'panier', 'indice'],
    simple:
      "En simple : une action est une part d'une seule entreprise ; un ETF est un panier de plusieurs actions ou actifs que l'on achète en une seule ligne.",
    advanced:
      "Un ETF peut être physique (détention des titres) ou synthétique (via un swap), avec des risques de contrepartie et des frais de gestion propres.",
    facts: [
      "Une action représente une fraction du capital d'une entreprise. Sa valeur dépend de cette entreprise et de l'offre et de la demande sur le marché.",
      "Un ETF (fonds négocié en Bourse) est un panier d'actifs coté comme une action. Il cherche souvent à répliquer un indice, par exemple le S&P 500.",
      "Acheter une action concentre le risque sur une société ; un ETF large répartit le risque sur de nombreux composants, mais reste exposé au risque du marché et de l'indice suivi.",
      "Les deux s'achètent et se vendent en Bourse, avec des frais de transaction. Un ETF ajoute généralement des frais de gestion annuels.",
    ],
    example:
      "Acheter une action Apple, c'est miser sur une entreprise. Acheter un ETF S&P 500, c'est détenir un petit morceau d'environ 500 grandes entreprises américaines.",
    hypotheses: [
      "Un ETF diversifié a tendance à moins dépendre d'une seule entreprise, mais il ne protège pas contre une baisse générale du marché.",
    ],
    uncertainties: [
      "Un ETF diversifié peut baisser autant que son indice : la diversification ne supprime pas le risque de marché.",
      "Le choix entre action et ETF dépend de l'objectif et du risque accepté ; je ne peux pas vous recommander l'un plutôt que l'autre.",
    ],
    followUps: ["Qu'est-ce qu'un indice boursier ?", "Explique-moi la diversification.", "Qu'est-ce qu'une action ?"],
    termIds: ['action', 'etf', 'indice-boursier', 'diversification'],
  },
  {
    id: 'ratio-risque-rendement',
    title: 'Le ratio risque/rendement',
    lessonId: 'm4-l4',
    phrases: [
      'ratio risque rendement',
      'ratio risque/rendement',
      'rapport gain risque',
      'rapport risque rendement',
      'risque rendement',
      'risque/rendement',
      'combien je peux gagner par rapport au risque',
    ],
    keywords: ['ratio', 'rendement', 'risque', 'gain', 'objectif'],
    simple:
      "En simple : le ratio compare ce que vous pouvez gagner à ce que vous acceptez de perdre. Risquer 5 € pour viser 15 € donne un rapport de 3 pour 1.",
    facts: [
      "Pour une position longue, le risque est la distance entre le prix d'entrée et le stop-loss ; le gain potentiel est la distance entre l'entrée et l'objectif.",
      "Rapport gain/risque = (objectif − entrée) ÷ (entrée − stop-loss). Exemple : entrée 100 €, stop 95 €, objectif 115 € → 15 ÷ 5 = 3.",
      "Certains appellent ce rapport « risque/rendement » et l'expriment à l'envers (1 pour 3). Il faut toujours préciser le sens du calcul.",
      "Le ratio ne dit rien de la probabilité d'atteindre l'objectif : un objectif très lointain est souvent moins probable.",
    ],
    example:
      "Avec un rapport de 1 pour 1 et sans frais, il faut gagner plus d'une fois sur deux pour être rentable. Avec un rapport de 3 pour 1, une réussite sur trois suffit à l'équilibre brut, si tant est que l'objectif soit atteignable.",
    steps: [
      "Définir l'entrée, le stop-loss et l'objectif avant l'opération.",
      "Calculer le risque par unité et le gain potentiel par unité.",
      "Diviser le gain potentiel par le risque.",
      "Confronter le résultat à la probabilité estimée et aux frais : un ratio élevé ne suffit pas.",
    ],
    uncertainties: [
      "La probabilité réelle d'atteindre l'objectif est inconnue.",
      "Un ratio calculé sur le papier peut être dégradé par le glissement, les gaps et les frais.",
    ],
    followUps: ["À quoi sert un stop-loss ?", 'Comment calculer la taille de ma position ?', 'Comment fonctionne un ordre limite ?'],
    termIds: ['ratio-risque-rendement', 'stop-loss', 'take-profit', 'objectif'],
  },
  {
    id: 'stop-loss',
    title: 'Le stop-loss et ses limites',
    lessonId: 'm4-l3',
    phrases: [
      'a quoi sert un stop loss',
      'a quoi sert le stop loss',
      'a quoi sert un stoploss',
      "qu'est ce qu'un stop loss",
      'quest ce que le stop loss',
      "c'est quoi un stop loss",
      'cest quoi un stop loss',
      'stop loss',
      'stop-loss',
      'ordre stop',
      'placer un stop',
    ],
    keywords: ['stop', 'stoploss', 'perte', 'limiter'],
    simple:
      "En simple : le stop-loss est un niveau de sortie automatique qui limite la perte si le prix va contre votre scénario.",
    facts: [
      "Un stop-loss est un ordre ou un niveau prédéfini qui clôture une position lorsque le prix atteint une perte jugée inacceptable.",
      "Pour une position longue, il se place sous le prix d'entrée. Si le prix l'atteint, la perte est réalisée et bornée.",
      "Le stop-loss protège contre un retournement violent et contre l'hésitation à vendre. Il évite de repousser indéfiniment la décision.",
      "Dans TradeLab, les niveaux sont surveillés à chaque nouvelle cotation. Si la cotation est périmée ou indisponible, la surveillance est mise en pause et un avertissement s'affiche.",
    ],
    example:
      "Achat à 100 €, stop-loss à 95 € : le risque est de 5 € par action, soit 5 % avant frais. Pour 10 actions, la perte maximale prévue est d'environ 50 €.",
    hypotheses: [
      "Un stop très proche du prix d'entrée a plus de chances d'être déclenché par la volatilité normale du marché.",
      "Un stop très large réduit la taille de position possible à risque constant.",
    ],
    uncertainties: [
      "Un stop-loss ne garantit pas le prix d'exécution : un gap ou une chute rapide peut l'exécuter plus bas que prévu.",
      "Un stop-loss trop serré peut sortir d'une position avant que le scénario initial ne se réalise.",
      "TradeLab reproduit ce risque : la sortie automatique simulée se fait au dernier cours disponible, pas au niveau théorique.",
    ],
    followUps: ['Comment calculer la taille de ma position ?', "Qu'est-ce que le take-profit ?", "Qu'est-ce qu'un ratio risque/rendement ?"],
    termIds: ['stop-loss', 'gap', 'glissement', 'volatilite'],
  },
  {
    id: 'cryptomonnaie',
    title: 'Les cryptomonnaies',
    lessonId: 'm1-l2',
    phrases: [
      'cryptomonnaie',
      'cryptomonnaies',
      'crypto',
      'bitcoin',
      'ethereum',
      'blockchain',
      'actif numerique',
      'actifs numeriques',
    ],
    keywords: ['crypto', 'bitcoin', 'ethereum', 'blockchain', 'jeton'],
    simple:
      "En simple : une cryptomonnaie est un actif numérique enregistré sur une blockchain. Elle ne représente pas une part d'entreprise.",
    facts: [
      "Une cryptomonnaie circule sur une blockchain, un registre numérique partagé où les transactions sont regroupées en blocs.",
      "Le Bitcoin, créé en 2009, est la première cryptomonnaie. Ethereum ajoute l'exécution de programmes appelés contrats intelligents.",
      "Une cryptomonnaie ne verse ni dividende ni bénéfice d'entreprise. Sa valeur dépend de l'offre, de la demande et de la confiance des participants.",
      "Le marché fonctionne 24 h/24, 7 jours sur 7, et connaît souvent des variations très fortes.",
    ],
    example:
      "Avec un Bitcoin à 80 000 $, acheter 0,01 BTC représente 800 $. Une baisse de 10 % du cours correspond alors à environ 80 $ de perte latente.",
    uncertainties: [
      "Les cryptomonnaies présentent des risques spécifiques : volatilité, sécurité des clés, faillites de plateformes, évolutions réglementaires.",
      "Aucune performance passée ne garantit une hausse future, et une perte peut être rapide et importante.",
    ],
    followUps: ["Qu'est-ce que la volatilité ?", "Quelle est la différence entre une action et un ETF ?", "Comment protéger mon capital ?"],
    termIds: ['blockchain', 'volatilite', 'contrat-intelligent', 'position-longue'],
  },
  {
    id: 'indice',
    title: 'Les indices boursiers',
    lessonId: 'm1-l4',
    phrases: [
      'indice boursier',
      'indices boursiers',
      'cac 40',
      's&p 500',
      'nasdaq 100',
      'nasdaq',
      'dax',
      'indice',
      'indices',
    ],
    keywords: ['indice', 'indices', 'cac', 'nasdaq', 'sp500', 'boursier'],
    simple:
      "En simple : un indice est un thermomètre du marché. Il résume la performance d'un groupe d'actions, comme le CAC 40 ou le S&P 500.",
    facts: [
      "Un indice boursier mesure la performance agrégée d'un panier d'actions, selon des règles de composition et de pondération.",
      "Le CAC 40 regroupe 40 grandes entreprises françaises ; le S&P 500 suit environ 500 grandes sociétés américaines ; le Nasdaq 100 est très orienté technologie.",
      "Un indice qui monte ne signifie pas que toutes ses composantes montent : il reflète une tendance moyenne pondérée.",
      "Un indice ne s'achète pas directement. On peut le suivre ou s'y exposer via des ETF ou des produits dérivés. TradeLab affiche les indices pour le suivi uniquement.",
    ],
    example:
      "Pour un indice équipondéré de trois actions qui gagnent respectivement +10 %, +2 % et −4 %, la variation moyenne est de (10 + 2 − 4) ÷ 3 = +2,67 %.",
    uncertainties: [
      "Un indice concentré sur un secteur ou quelques grandes valeurs peut être plus volatil qu'il n'y paraît.",
      "Les contrats à terme et CFD sur indices ne sont pas simulés dans TradeLab : ils exigent des règles de marge et d'échéance spécifiques.",
    ],
    followUps: ["Qu'est-ce qu'un ETF ?", "Qu'est-ce qu'une action ?", "Explique-moi les tendances."],
    termIds: ['indice-boursier', 'etf', 'ponderation', 'tendance'],
  },
  {
    id: 'matiere-premiere',
    title: 'Les matières premières',
    lessonId: 'm1-l5',
    phrases: [
      'matiere premiere',
      'matieres premieres',
      'or',
      'argent metal',
      'petrole',
      'gaz naturel',
      'wti',
      'once troy',
      'commodities',
    ],
    keywords: ['matiere', 'premiere', 'petrole', 'or', 'argent', 'metal', 'energie', 'wti'],
    simple:
      "En simple : une matière première est une ressource de base, comme le pétrole ou l'or, dont le prix dépend de l'offre et de la demande réelles.",
    facts: [
      "Les matières premières regroupent les métaux (or, argent, platine), l'énergie (pétrole, gaz naturel) et les produits agricoles.",
      "Leur prix dépend de l'offre, de la demande industrielle, des stocks, du coût de transport et du contexte géopolitique.",
      "Les investisseurs s'y exposent souvent via des contrats à terme, des ETF adossés à la matière ou des dérivés, rarement par stockage physique.",
      "Dans TradeLab, l'or, l'argent, le pétrole WTI, le gaz naturel et le platine sont consultables pour le suivi ; leur simulation n'est pas activée dans cette version.",
    ],
    example:
      "L'or se cote par once troy (environ 31,1 grammes). Si l'once passe de 2 600 $ à 2 730 $, elle progresse d'environ 5 %.",
    uncertainties: [
      "Les matières premières peuvent être très volatiles et dépendre d'événements imprévisibles.",
      "Les contrats à terme comportent des échéances, des rôles de position et des appels de marge qui ne sont pas simulés dans TradeLab.",
    ],
    followUps: ["Qu'est-ce qu'un contrat à terme ?", "Explique-moi la diversification.", "Qu'est-ce que la volatilité ?"],
    termIds: ['matiere-premiere', 'contrat-a-terme', 'once-troy', 'volatilite'],
  },
  {
    id: 'achat-vente',
    title: 'Achat, vente et positions',
    lessonId: 'm2-l1',
    phrases: [
      'achat et vente',
      'acheter et vendre',
      'comment acheter',
      'comment vendre',
      'ouvrir une position',
      'fermer une position',
      'position longue',
      'vente partielle',
      'vendre une partie',
    ],
    keywords: ['achat', 'vente', 'acheter', 'vendre', 'position', 'partielle', 'longue'],
    simple:
      "En simple : acheter ouvre une position, vendre la ferme en tout ou en partie. La différence entre le prix de vente et le coût d'achat donne le résultat.",
    facts: [
      "TradeLab simule uniquement des positions longues au comptant : on achète d'abord un actif, puis on le revend. On ne peut pas vendre un actif que l'on ne détient pas.",
      "À l'achat, le solde disponible diminue du montant de l'opération et des frais simulés. La position stocke la quantité et le prix moyen d'entrée.",
      "À la vente, le portefeuille reçoit le produit de la vente diminué des frais. Le résultat réalisé est la différence entre ce produit net et le coût de revient de la partie vendue.",
      "Une vente partielle réduit la quantité et le coût de revient proportionnellement, sans changer le prix moyen d'entrée.",
    ],
    example:
      "Achat de 10 actions à 25 € : 250 € + 0,25 € de frais = 250,25 €. Revente à 30 € : 300 € − 0,30 € = 299,70 €. Résultat réalisé : 49,45 €.",
    uncertainties: [
      "Le résultat dépend du prix au moment de la vente : il n'est pas connu à l'avance.",
      "Les frais réduisent les gains et aggravent les pertes.",
    ],
    followUps: ["Comment calcule-t-on le prix moyen d'entrée ?", "Qu'est-ce qu'un ordre au marché ?", "Comment sont calculés les frais ?"],
    termIds: ['position-longue', 'position-au-comptant', 'resultat-realise', 'prix-d-entree', 'prix-de-sortie'],
  },
];
