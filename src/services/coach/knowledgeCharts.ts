import type { CoachKnowledgeEntry } from './knowledgeCore';

export const CHART_ENTRIES: CoachKnowledgeEntry[] = [
  {
    id: 'tendance',
    title: 'Les tendances de marché',
    lessonId: 'm3-l3',
    phrases: [
      'tendance',
      'tendances',
      'tendance haussiere',
      'tendance baissiere',
      'comment identifier une tendance',
      'marche en range',
      'range',
    ],
    keywords: ['tendance', 'haussiere', 'baissiere', 'range', 'sommets', 'creux', 'correction'],
    simple:
      "En simple : une tendance haussière enchaîne des sommets et des creux de plus en plus hauts. Une tendance baissière fait l'inverse. Un range oscille entre deux bornes.",
    facts: [
      "Une tendance haussière se reconnaît par des plus hauts et des plus bas de plus en plus élevés ; une tendance baissière par des plus hauts et des plus bas de plus en plus bas.",
      "Un range est une zone de fluctuation entre un support et une résistance, sans direction dominante.",
      "Les corrections font partie des tendances : une baisse temporaire ne signifie pas forcément un retournement.",
      "Une tendance passée ne garantit pas sa poursuite. Plus elle dure, plus une correction ou une rupture devient possible.",
    ],
    example:
      "Creux successifs à 95, 104, 112 € et sommets à 110, 120 € : la structure est haussière. Si le prix casse le dernier creux à 112 € avec un sommet plus bas, la structure est remise en cause.",
    uncertainties: [
      "La rupture d'une tendance n'est jamais annoncée à l'avance ; les signaux peuvent être tardifs ou faux.",
      "Acheter après une forte hausse expose à une correction ; le rapport gain/risque doit être réévalué au prix actuel.",
    ],
    followUps: ["Qu'est-ce qu'un support ou une résistance ?", "Comment utiliser le volume ?", "Qu'est-ce que la volatilité ?"],
    termIds: ['tendance', 'range', 'correction', 'support', 'resistance'],
  },
  {
    id: 'volumes',
    title: 'Le volume en analyse technique',
    lessonId: 'm3-l4',
    phrases: [
      'volume',
      'volumes',
      'volume de transaction',
      'utiliser le volume',
      'pic de volume',
      'comment utiliser le volume',
    ],
    keywords: ['volume', 'volumes', 'participation', 'confirmation', 'echanges'],
    simple:
      "En simple : le volume indique combien d'actifs ont été échangés. Un gros volume montre que beaucoup de monde participe, mais ne dit pas si le prix va monter ou baisser.",
    facts: [
      "Le volume correspond à la quantité d'actifs échangés sur une période. Chaque transaction met un acheteur face à un vendeur.",
      "Un volume élevé traduit une forte participation, pas une direction. Il faut l'observer avec le mouvement du prix.",
      "Une cassure accompagnée d'un volume nettement supérieur à la moyenne récente est jugée plus crédible qu'une cassure sans élan.",
      "Le volume est relatif : on le compare à sa propre moyenne récente (par exemple 20 périodes) et au type d'actif.",
    ],
    example:
      "Une action casse un plus haut avec un volume deux fois supérieur à sa moyenne sur 20 jours : la participation est forte. Avec un volume deux fois inférieur, le mouvement peut n'être dû qu'à quelques ordres.",
    uncertainties: [
      "Un pic de volume peut marquer un retournement comme une simple accélération, voire une erreur de données.",
      "Le volume ne prédit jamais la direction future du prix.",
    ],
    followUps: ["Qu'est-ce qu'une fausse cassure ?", "Explique-moi les tendances.", "Qu'est-ce qu'un indicateur technique ?"],
    termIds: ['volume', 'pic-de-volume', 'confirmation', 'fausse-cassure'],
  },
  {
    id: 'indicateurs',
    title: 'Les indicateurs techniques',
    lessonId: 'm3-l5',
    phrases: [
      'indicateur technique',
      'indicateurs techniques',
      'moyenne mobile',
      'moyennes mobiles',
      'rsi',
      'quest ce que le rsi',
      "qu'est ce que le rsi",
      'macd',
      'indicateur',
      'indicateurs',
    ],
    keywords: ['indicateur', 'indicateurs', 'moyenne', 'mobile', 'rsi', 'macd', 'oscillateur'],
    simple:
      "En simple : un indicateur technique est un calcul sur les prix passés. Il aide à décrire le marché, mais il ne voit pas l'avenir.",
    facts: [
      "Un indicateur technique est calculé à partir des prix et parfois des volumes passés.",
      "Une moyenne mobile lisse les prix sur N périodes. La moyenne mobile simple de 20 jours est la moyenne des 20 dernières clôtures.",
      "Le RSI compare la force des hausses et des baisses récentes sur une échelle de 0 à 100. Un RSI élevé est dit « suracheté », un RSI bas « survendu ».",
      "Un marché suracheté peut rester élevé longtemps : un indicateur décrit un état passé, il ne prédit pas un retournement.",
    ],
    example:
      "Si les 20 dernières clôtures totalisent 2 400 €, la moyenne mobile simple vaut 2 400 ÷ 20 = 120 €. Un prix à 118 € est sous sa moyenne de court terme, sans que cela garantisse une baisse.",
    hypotheses: [
      "Empiler plusieurs indicateurs calculés sur les mêmes prix donne souvent une illusion de confirmation : leurs signaux sont redondants.",
    ],
    uncertainties: [
      "Les indicateurs produisent des faux signaux, en particulier dans les ranges et lors des mouvements brutaux.",
      "Aucun indicateur ne garantit un gain ni ne remplace une gestion du risque.",
    ],
    followUps: ["Explique-moi les chandeliers japonais.", "Qu'est-ce que la volatilité ?", "Qu'est-ce qu'un faux signal ?"],
    termIds: ['indicateur-technique', 'moyenne-mobile', 'rsi', 'tendance'],
  },
  {
    id: 'prix-entree-sortie',
    title: "Prix d'entrée, prix de sortie et performance",
    lessonId: 'm2-l2',
    phrases: [
      'prix d entree et prix de sortie',
      'prix d entree et de sortie',
      'calculer une performance',
      'calculer mon resultat',
      'comment calculer le resultat',
      'performance en pourcentage',
      'resultat brut',
      'gain brut',
    ],
    keywords: ['entree', 'sortie', 'performance', 'pourcentage', 'resultat', 'gain'],
    simple:
      "En simple : résultat brut = (prix de sortie − prix d'entrée) × quantité. La performance rapporte ce résultat au montant investi.",
    facts: [
      "Pour une position longue, le résultat brut vaut (prix de sortie − prix d'entrée) × quantité.",
      "La performance en pourcentage vaut (prix de sortie − prix d'entrée) ÷ prix d'entrée × 100.",
      "Les frais d'achat et de vente réduisent le résultat net et la performance nette.",
      "Les pourcentages ne sont pas symétriques : une baisse de 50 % exige une hausse de 100 % pour revenir au point de départ.",
    ],
    example:
      "Entrée à 50 €, sortie à 60 € sur 10 actions : gain brut = (60 − 50) × 10 = 100 €. Performance = 100 ÷ 500 × 100 = 20 %.",
    steps: [
      "Identifier le prix d'entrée, le prix de sortie et la quantité.",
      "Calculer le résultat brut, puis la performance en pourcentage.",
      "Déduire les frais et tenir compte de la conversion de devise si nécessaire.",
      "Comparer le résultat net au scénario prévu.",
    ],
    uncertainties: [
      "La performance passée ne dit rien de la performance future.",
      "Le prix de sortie réel peut différer du prix affiché à cause du glissement.",
    ],
    followUps: ["Comment sont calculés les frais ?", "Comment fonctionne la conversion de devise ?", "Pourquoi mon opération est perdante ?"],
    termIds: ['prix-d-entree', 'prix-de-sortie', 'performance', 'resultat-net', 'cout-total'],
  },
];
