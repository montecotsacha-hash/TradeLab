import type { CoachKnowledgeEntry } from './knowledgeCore';

export const RISK_ENTRIES: CoachKnowledgeEntry[] = [
  {
    id: 'capital',
    title: 'Protéger son capital',
    lessonId: 'm4-l1',
    phrases: [
      'proteger mon capital',
      'gerer mon capital',
      'quest ce que le capital',
      "qu'est ce que le capital",
      'capital de depart',
      'pourquoi proteger son capital',
      'drawdown',
      'perte de 50',
    ],
    keywords: ['capital', 'drawdown', 'protection', 'perte', 'recuperer'],
    simple:
      "En simple : le capital est l'argent total de votre portefeuille. Le protéger évite qu'une mauvaise série vous empêche de continuer.",
    facts: [
      "Le capital total comprend le solde disponible et la valeur des positions.",
      "Une perte de 50 % exige une hausse de 100 % pour revenir au point de départ. Plus la perte est profonde, plus la récupération est difficile.",
      "Limiter le risque par opération, par exemple à 1 % du capital, empêche quelques erreurs de détruire le portefeuille.",
      "En trading réel, n'engagez que de l'argent dont la perte ne mettrait pas en danger votre situation. Dans TradeLab, le capital est fictif.",
    ],
    example:
      "Avec 10 000 € et 1 % de risque par opération, une perte au stop coûte 100 €. Après cinq pertes de suite, il reste environ 9 510 €, soit une baisse d'environ 5 %, encore récupérable.",
    uncertainties: [
      "Même avec une bonne gestion du risque, une série de pertes ou un gap peuvent réduire le capital.",
      "Il n'existe pas de pourcentage de risque universel : il dépend de la méthode et de la tolérance de chacun.",
    ],
    followUps: ['Comment calculer la taille de ma position ?', "Pourquoi mon opération est perdante ?", "Qu'est-ce que la diversification ?"],
    termIds: ['capital', 'drawdown', 'risque-par-operation', 'gap'],
  },
  {
    id: 'risque-operation',
    title: 'Risque par opération et taille de position',
    lessonId: 'm4-l2',
    phrases: [
      'taille de position',
      'taille de ma position',
      'calculer la taille de position',
      'calculer une taille de position',
      'risque par operation',
      'combien risquer par operation',
      'combien acheter',
      'quelle quantite acheter',
      'position sizing',
    ],
    keywords: ['taille', 'position', 'quantite', 'risque', 'operation', 'combien'],
    simple:
      "En simple : décidez d'abord combien d'euros vous acceptez de perdre, puis divisez ce montant par la distance jusqu'au stop-loss. Vous obtenez la quantité à acheter.",
    facts: [
      "Le risque par opération est la perte maximale acceptée si le stop-loss est atteint. Il s'exprime souvent en pourcentage du capital.",
      "Formule : quantité = (capital × risque en %) ÷ (prix d'entrée − prix du stop-loss).",
      "Plus le stop-loss est éloigné, plus la quantité doit être petite pour conserver le même risque en euros.",
      "Il faut aussi vérifier que le coût total, frais inclus, reste inférieur au solde disponible.",
    ],
    example:
      "Capital 10 000 €, risque 1 % = 100 €. Entrée 50 €, stop-loss 48 € : distance 2 €. Quantité = 100 ÷ 2 = 50 actions. Montant brut 2 500 €, frais simulés 2,50 €.",
    steps: [
      "Choisir le pourcentage de capital à risquer (par exemple 0,5 % ou 1 %).",
      "Calculer le risque en euros : capital × pourcentage.",
      "Calculer la distance au stop-loss : entrée − stop.",
      "Diviser le risque en euros par la distance, puis arrondir vers le bas.",
      "Vérifier le financement, les frais et le risque de gap.",
    ],
    uncertainties: [
      "La formule suppose une exécution exacte au stop-loss : un gap ou un glissement peut augmenter la perte réelle.",
      "Un stop très serré donne une quantité élevée, mais il a plus de chances d'être déclenché par la volatilité.",
    ],
    followUps: ["À quoi sert un stop-loss ?", "Qu'est-ce que le ratio risque/rendement ?", "Comment protéger mon capital ?"],
    termIds: ['taille-de-position', 'risque-par-operation', 'distance-au-stop', 'stop-loss'],
  },
  {
    id: 'diversification',
    title: 'La diversification',
    lessonId: 'm4-l5',
    phrases: ['diversification', 'diversifier', 'diversifier mon portefeuille', 'correlation', 'risque specifique'],
    keywords: ['diversification', 'diversifier', 'correlation', 'panier', 'concentration'],
    simple:
      "En simple : diversifier, c'est répartir son argent entre plusieurs actifs différents pour qu'une seule mauvaise position ne fasse pas tout chuter.",
    facts: [
      "La diversification répartit le capital entre plusieurs actifs, secteurs ou classes d'actifs.",
      "Elle réduit le risque spécifique, c'est-à-dire le risque propre à une entreprise ou à une position isolée.",
      "La corrélation mesure la tendance de deux actifs à évoluer ensemble. Cinq actions du même secteur restent très corrélées.",
      "La diversification ne supprime pas le risque de marché : en cas de crise, beaucoup d'actifs peuvent baisser en même temps.",
    ],
    example:
      "10 000 € sur une seule action : une baisse de 25 % coûte 2 500 €. Répartis sur cinq actions de secteurs différents, une baisse de 25 % de l'une coûte 500 €, soit 5 % du portefeuille, si les autres restent stables.",
    uncertainties: [
      "Les corrélations augmentent souvent pendant les crises, au moment où l'on aurait le plus besoin de diversification.",
      "Trop diversifier peut aussi diluer les gains et rendre le portefeuille difficile à suivre.",
    ],
    followUps: ["Quelle est la différence entre une action et un ETF ?", "Comment protéger mon capital ?", "Pourquoi mon opération est perdante ?"],
    termIds: ['diversification', 'correlation', 'risque-specifique', 'etf'],
  },
  {
    id: 'levier',
    title: "L'effet de levier et ses dangers",
    lessonId: 'm4-l6',
    phrases: [
      'effet de levier',
      'levier',
      'trade avec levier',
      'levier 5',
      'levier x5',
      'appel de marge',
      'liquidation',
      'marge',
    ],
    keywords: ['levier', 'marge', 'liquidation', 'emprunt', 'amplifier'],
    simple:
      "En simple : le levier permet de contrôler plus gros que son argent. Si le marché bouge dans le bon sens, vous gagnez plus ; s'il bouge contre vous, vous perdez plus, très vite.",
    facts: [
      "Avec un levier ×5, une mise de 1 000 € contrôle une exposition de 5 000 €.",
      "Une variation de 10 % du marché représente alors 500 €, soit 50 % de la mise, dans un sens comme dans l'autre.",
      "Les courtiers exigent une marge et peuvent fermer les positions quand les pertes s'approchent de la garantie : c'est l'appel de marge ou la liquidation.",
      "TradeLab v1 ne simule aucun effet de levier : les mécanismes de marge, de liquidation et de financement exigent une spécification exacte.",
    ],
    example:
      "Mise 1 000 €, levier ×5, exposition 5 000 €. Le marché baisse de 10 % : perte de 500 €, soit 50 % de la mise. Sans levier, la même baisse n'aurait coûté que 100 €.",
    uncertainties: [
      "Avec un levier élevé, une variation apparemment modérée peut effacer la totalité de la mise, voire davantage selon les conditions du courtier.",
      "Le levier ne crée pas de rendement : il amplifie mécaniquement le risque.",
    ],
    followUps: ["Comment protéger mon capital ?", "Qu'est-ce que la volatilité ?", "Qu'est-ce qu'un appel de marge ?"],
    termIds: ['effet-de-levier', 'marge', 'appel-de-marge', 'volatilite'],
  },
  {
    id: 'take-profit',
    title: 'Le take-profit',
    lessonId: 'm4-l4',
    phrases: [
      'take profit',
      'take-profit',
      'objectif de gain',
      'a quoi sert le take profit',
      "qu'est ce qu'un take profit",
      'quest ce que le take profit',
      'placer un objectif',
    ],
    keywords: ['take', 'profit', 'objectif', 'gain', 'sortie'],
    simple:
      "En simple : le take-profit est un niveau de sortie qui clôture la position quand le gain visé est atteint.",
    facts: [
      "Un take-profit est un niveau prédéfini au-dessus du prix d'entrée pour une position longue.",
      "Il permet de fixer un objectif avant l'ouverture de la position et de mesurer le gain potentiel par rapport au risque.",
      "Dans TradeLab, un take-profit est surveillé avec le stop-loss à chaque nouvelle cotation fraîche. Si le prix atteint ou dépasse le niveau, la position est vendue en simulation.",
      "Comme pour le stop-loss, l'exécution se fait au prix courant disponible, pas au niveau théorique.",
    ],
    example:
      "Achat à 100 €, take-profit à 120 €, stop-loss à 90 € : gain potentiel 20 €, risque 10 €, rapport 2 pour 1.",
    uncertainties: [
      "Fixer un objectif trop proche peut limiter un mouvement plus ample ; le fixer trop loin peut réduire la probabilité de l'atteindre.",
      "Un take-profit n'est pas une garantie de gain : le prix peut redescendre avant de l'atteindre.",
    ],
    followUps: ["À quoi sert un stop-loss ?", "Qu'est-ce qu'un ratio risque/rendement ?", "Comment modifier mes niveaux dans le simulateur ?"],
    termIds: ['take-profit', 'objectif', 'stop-loss', 'ratio-risque-rendement'],
  },
  {
    id: 'frais',
    title: 'Les frais simulés',
    lessonId: 'm2-l1',
    phrases: [
      'frais simules',
      'frais de transaction',
      'combien de frais',
      'comment sont calcules les frais',
      'frais de courtage',
      'commission',
      'frais',
    ],
    keywords: ['frais', 'commission', 'cout', 'courtage'],
    simple:
      "En simple : dans TradeLab, chaque achat et chaque vente coûte 0,10 % du montant. Les frais réduisent vos gains et augmentent vos pertes.",
    facts: [
      "TradeLab applique 0,10 % de frais simulés sur le montant de chaque opération, converti dans la devise du portefeuille et arrondi au centime.",
      "À l'achat, les frais s'ajoutent au coût : le solde diminue du montant plus les frais.",
      "À la vente, les frais se déduisent du produit : le solde augmente du montant moins les frais.",
      "Le résultat réalisé est calculé après imputation des frais d'achat et de vente à la partie vendue.",
    ],
    example:
      "Achat de 400 € : 0,40 € de frais, coût total 400,40 €. Vente à 440 € : 0,44 € de frais, produit net 439,56 €. Résultat net : 39,16 € au lieu de 40 € bruts.",
    uncertainties: [
      "Les frais réels varient selon le courtier, le produit et le marché ; 0,10 % est une simplification pédagogique.",
      "Des frais fréquents pèsent d'autant plus que l'on multiplie les opérations.",
    ],
    followUps: ["Comment fonctionne la conversion de devise ?", 'Comment calculer mon résultat ?', 'Comment protéger mon capital ?'],
    termIds: ['frais-simules', 'cout-total', 'resultat-net'],
  },
  {
    id: 'conversion-devise',
    title: 'La conversion de devise',
    lessonId: 'm1-l3',
    phrases: [
      'conversion de devise',
      'conversion de devises',
      'taux de change',
      'changer de devise',
      'devise du portefeuille',
      'convertir des dollars en euros',
      'portefeuille en euros',
    ],
    keywords: ['conversion', 'devise', 'change', 'taux', 'euro', 'dollar'],
    simple:
      "En simple : si votre portefeuille est en euros et que vous achetez un actif coté en dollars, TradeLab convertit le montant avec le taux de change disponible.",
    facts: [
      "Chaque actif est coté dans une devise : USD pour la plupart des actions américaines et cryptomonnaies, EUR ou autre pour certains indices.",
      "Le portefeuille possède une devise principale. Toute opération sur un actif coté dans une autre devise est convertie via les paires Forex disponibles.",
      "Le taux de change est trouvé par la paire directe, son inverse ou un croisement via une autre devise (par exemple USD → EUR → GBP).",
      "Si aucun taux frais n'est disponible, TradeLab bloque l'opération et explique pourquoi : aucun taux n'est inventé.",
    ],
    example:
      "Portefeuille en euros, achat de 0,1 Bitcoin à 50 000 $ avec EUR/USD à 1,10 : le montant en euros est de 5 000 ÷ 1,10 ≈ 4 545,45 €, plus les frais.",
    uncertainties: [
      "Le taux de change peut varier entre l'achat et la vente, ce qui ajoute un effet de change au résultat.",
      "Une cotation Forex périmée ou indisponible empêche la conversion et donc l'opération.",
    ],
    followUps: ["Explique-moi le fonctionnement du Forex.", "Comment sont calculés les frais ?", "Comment est valorisé mon portefeuille ?"],
    termIds: ['conversion-de-devise', 'forex', 'devise-de-base', 'liquidite'],
  },
  {
    id: 'gestion-risque',
    title: 'La gestion du risque',
    lessonId: 'm4-l1',
    phrases: [
      'gestion du risque',
      'gerer le risque',
      'gerer mon risque',
      'maitriser le risque',
      'reduire le risque',
      'comment limiter les pertes',
    ],
    keywords: ['risque', 'pertes', 'limiter', 'gerer', 'protection'],
    simple:
      "En simple : gérer le risque, c'est décider à l'avance combien vous acceptez de perdre, répartir votre argent et ne jamais laisser une seule opération décider de votre sort.",
    facts: [
      "La gestion du risque commence par la taille des positions : risquer une petite part du capital par opération, par exemple 0,5 % à 1 %.",
      "Le stop-loss borne la perte si le scénario est invalidé ; le ratio gain/risque vérifie que le gain potentiel justifie le risque.",
      "La diversification réduit le poids d'une mauvaise position, sans supprimer le risque de marché.",
      "Éviter l'effet de levier non maîtrisé et les opérations impulsives fait partie de la protection du capital.",
    ],
    example:
      "Capital 10 000 €, risque 1 % par opération (100 €), stop à 2 € sous l'entrée : 50 actions au maximum. Si le stop est touché, la perte reste d'environ 1 % du capital, même si le marché continue de baisser.",
    steps: [
      "Fixer un risque maximal par opération en pourcentage du capital.",
      "Calculer la taille de position à partir du stop-loss.",
      "Diversifier entre plusieurs positions et secteurs.",
      "Tenir un journal pour vérifier que le plan est respecté.",
      "Accepter les pertes prévues comme un coût normal de l'activité.",
    ],
    uncertainties: [
      "Aucune méthode ne supprime le risque : gaps, liquidité et événements imprévus peuvent dépasser les limites prévues.",
      "Une gestion du risque rigoureuse réduit la probabilité de ruine, elle ne garantit pas la rentabilité.",
    ],
    followUps: ['Comment calculer la taille de ma position ?', "À quoi sert un stop-loss ?", "Qu'est-ce que la diversification ?"],
    termIds: ['risque-par-operation', 'stop-loss', 'diversification', 'capital', 'effet-de-levier'],
  },
];
