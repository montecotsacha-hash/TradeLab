import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, num, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'patterns',
    order: 8,
    title: 'Figures chartistes',
    shortTitle: 'Figures',
    description: 'Cassures, drapeaux, triangles et retournements : lire les structures de prix.',
    illustration: 'chart',
  },
  {
    id: 'indicators',
    order: 9,
    title: 'Indicateurs techniques',
    shortTitle: 'Indicateurs',
    description: 'Moyennes mobiles, RSI, MACD et bandes de Bollinger sans faux signaux.',
    illustration: 'indicators',
  },
];

const lessons: Lesson[] = [
  // ── Unité 8 : Figures chartistes ─────────────────────────────────────────
  L({
    id: 'm8-l1',
    moduleId: 'patterns',
    title: 'Cassures et retests : reconnaître un vrai signal',
    shortDescription: 'Différencier une cassure confirmée d’un faux départ.',
    intro:
      'Une cassure se produit quand le prix dépasse une zone de résistance ou casse un support. Mais beaucoup de cassures échouent : volume, clôture et retest aident à faire la différence.',
    sections: [
      {
        title: 'Clôture et volume',
        body: [
          'Une cassure crédible se fait souvent avec une clôture nette au-delà du niveau et un volume supérieur à la moyenne. Un simple pic intraday qui revient sous la résistance est un signal fragile, souvent le fait de quelques ordres isolés.',
        ],
      },
      {
        title: 'Le retest',
        body: [
          'Après une cassure, le prix revient parfois tester l’ancienne résistance, devenue support. Un retest qui tient avec un volume faible est souvent un point d’entrée plus sûr qu’une poursuite immédiate.',
          'Un retour franc sous le niveau cassé suggère un faux signal : mieux vaut alors annuler le scénario que s’entêter.',
        ],
        bullets: ['Clôture au-delà du niveau + volume = cassure plus fiable.', 'Retest tenu = zone d’entrée potentielle.', 'Retour sous le niveau = scénario invalidé.'],
      },
    ],
    example: {
      title: 'Exemple : cassure à 52 €',
      body: [
        'Une action stagne sous 52 € pendant plusieurs semaines. Elle clôture à 53,40 € avec un volume deux fois supérieur à la moyenne, puis revient à 52,20 € sans passer sous 52 €.',
        'La cassure est confirmée par la clôture, le volume et le retest. Un stop sous 51 € limite le risque si le mouvement échoue.',
      ],
      takeaway: 'Une cassure se juge sur la clôture, le volume et le comportement au retest.',
    },
    exercise: ex(
      'Une action dépasse brièvement une résistance en séance mais clôture en dessous, avec un volume faible. Que retenir ?',
      'La cassure n’est pas confirmée : c’est un signal fragile, voire un faux départ',
      'Il faut acheter immédiatement, la cassure est certaine',
      'Il faut vendre toutes ses positions',
      'Sans clôture au-dessus du niveau ni volume, la cassure manque de confirmation.',
      'Exact : sans clôture ni volume, le signal reste fragile.',
    ),
    quiz: [
      q(
        'Quel élément renforce le plus une cassure haussière ?',
        'Une clôture nette au-dessus du niveau avec un volume supérieur à la moyenne',
        'Un passage intraday très bref au-dessus du niveau',
        'Une baisse du volume le jour de la cassure',
        'La clôture valide le dépassement et le volume montre la participation des acheteurs.',
        0,
      ),
      q(
        'Après une cassure, un retest réussi consiste à…',
        'revenir tester l’ancienne résistance sans repasser durablement en dessous',
        'retomber franchement sous la résistance pendant plusieurs jours',
        'doubler la position sans stop-loss',
        'L’ancienne résistance devient support : le prix la teste puis repart.',
        0,
      ),
    ],
    summary: ['Une cassure fiable clôture au-delà du niveau avec du volume.', 'Le retest de l’ancienne résistance peut offrir une entrée plus sûre.', 'Un retour sous le niveau invalide le scénario.'],
    keyTerms: [
      { term: 'Cassure (breakout)', definition: 'Dépassement confirmé d’un niveau de résistance ou de support.' },
      { term: 'Retest', definition: 'Retour du prix tester le niveau cassé pour vérifier qu’il tient.' },
    ],
  }),
  L({
    id: 'm8-l2',
    moduleId: 'patterns',
    title: 'Drapeaux et triangles : les figures de continuation',
    shortDescription: 'Repérer une pause avant la reprise de tendance et mesurer son objectif.',
    intro:
      'Un drapeau ou un triangle se forme quand le prix marque une pause après un mouvement fort. Ces figures de continuation anticipent souvent une reprise dans la même direction, avec un objectif mesuré par la taille du mouvement initial.',
    sections: [
      {
        title: 'Drapeau et triangle ascendant',
        body: [
          'Un drapeau est une petite consolidation en pente légèrement contraire à la tendance, avec des volumes qui diminuent. Un triangle ascendant montre des plus hauts bloqués sur une résistance horizontale et des plus bas de plus en plus hauts.',
        ],
      },
      {
        title: 'Objectif mesuré et invalidation',
        body: [
          'L’objectif se projette en ajoutant la hauteur du mouvement initial (le « mât ») au point de cassure. Ce n’est qu’une estimation : un volume faible à la cassure ou un retour dans la figure imposent de réduire ou d’annuler le scénario.',
        ],
        bullets: ['Pause courte après un mouvement fort.', 'Objectif = point de cassure ± hauteur du mât.', 'Le stop se place sous la figure, pas au hasard.'],
      },
    ],
    example: {
      title: 'Exemple : drapeau entre 40 € et 52 €',
      body: [
        'Le cours monte de 40 € à 50 € (mât de 10 €), consolide en drapeau, puis casse à 52 €.',
        'Objectif mesuré : 52 + 10 = 62 €. Un stop sous le bas du drapeau limite le risque si la cassure échoue.',
      ],
      takeaway: 'La hauteur du mouvement initial donne un objectif indicatif, pas une garantie.',
    },
    exercise: num(
      'Un titre monte de 40 € à 50 €, consolide en drapeau, puis casse à 52 €. Quel est l’objectif mesuré par la hauteur du mât ?',
      '€',
      62,
      'Hauteur du mât = 50 − 40 = 10 €. Ajoutez-la au point de cassure.',
      'Mât : 50 − 40 = 10 €. Objectif : 52 + 10 = 62 €.',
      0.05,
    ),
    quiz: [
      q(
        'Pendant un drapeau, le volume a tendance à…',
        'diminuer pendant la pause puis augmenter à la cassure',
        'exploser pendant toute la pause',
        'devenir nul',
        'La contraction du volume montre une pause ; son retour accompagne la cassure.',
        0,
      ),
      q(
        'Comment estime-t-on l’objectif d’un drapeau haussier ?',
        'Point de cassure + hauteur du mouvement initial',
        'Point de cassure − hauteur du mouvement initial',
        'Toujours +100 %',
        'On projette la hauteur du mât depuis le point de cassure.',
        0,
      ),
    ],
    summary: ['Drapeaux et triangles sont des pauses dans une tendance.', 'L’objectif mesuré projette la hauteur du mât.', 'Le stop se place sous la figure et non arbitrairement.'],
    keyTerms: [
      { term: 'Drapeau', definition: 'Courte consolidation après un mouvement fort, précédant souvent une reprise de tendance.' },
      { term: 'Objectif mesuré', definition: 'Cible estimée en projetant la hauteur du mouvement initial depuis le point de cassure.' },
    ],
  }),
  createDrill('rr', { id: 'm8-l3', moduleId: 'patterns', title: 'Atelier : ratio risque/rendement sur une cassure', seed: 803 }),
  createDrill('expectancy', { id: 'm8-l4', moduleId: 'patterns', title: 'Atelier : espérance d’une stratégie de cassure', seed: 804 }),
  createDrill('drawdown', { id: 'm8-l5', moduleId: 'patterns', title: 'Atelier : faux signaux et récupération du capital', seed: 805 }),

  // ── Unité 9 : Indicateurs techniques ─────────────────────────────────────
  L({
    id: 'm9-l1',
    moduleId: 'indicators',
    title: 'Moyennes mobiles : suivre la tendance',
    shortDescription: 'Comprendre la moyenne mobile simple, son retard et ses croisements.',
    intro:
      'Une moyenne mobile lisse les prix sur une période donnée pour faire ressortir la tendance. C’est un indicateur simple, mais elle retardé par construction : elle décrit le passé, elle ne devine pas l’avenir.',
    sections: [
      {
        title: 'Moyenne simple et moyenne exponentielle',
        body: [
          'La moyenne mobile simple (SMA) additionne les N dernières clôtures puis divise par N. La moyenne exponentielle (EMA) donne plus de poids aux prix récents, ce qui la rend plus réactive mais aussi plus sensible au bruit.',
        ],
      },
      {
        title: 'Croisements et faux signaux',
        body: [
          'Un croisement de deux moyennes (par exemple 20 et 50 jours) est souvent utilisé pour repérer un changement de tendance. Dans un marché sans direction, les croisements se multiplient et donnent de faux signaux : la moyenne mobile est surtout utile en tendance.',
        ],
        bullets: ['SMA = somme des N clôtures ÷ N.', 'EMA = plus réactive, plus sensible au bruit.', 'Les croisements sont peu fiables en marché latéral.'],
      },
    ],
    example: {
      title: 'Exemple : moyenne mobile sur 4 jours',
      body: [
        'Les clôtures des quatre derniers jours sont 10 €, 12 €, 14 € et 16 €. Moyenne simple = (10 + 12 + 14 + 16) ÷ 4 = 13 €.',
        'Le lendemain, la clôture est 20 € : la moyenne passe à (12 + 14 + 16 + 20) ÷ 4 = 15,5 €. La moyenne monte, mais avec du retard sur le prix.',
      ],
      takeaway: 'La moyenne mobile confirme une tendance avec du retard ; elle ne prédit pas son retournement.',
    },
    exercise: num(
      'Les quatre dernières clôtures sont 10 €, 12 €, 14 € et 16 €. Quelle est leur moyenne mobile simple ?',
      '€',
      13,
      'Additionnez les quatre cours puis divisez par 4.',
      '(10 + 12 + 14 + 16) ÷ 4 = 52 ÷ 4 = 13 €.',
      0.02,
    ),
    quiz: [
      q(
        'La moyenne mobile exponentielle (EMA) se distingue de la moyenne simple (SMA) parce que…',
        'elle donne plus de poids aux prix récents',
        'elle ignore les prix récents',
        'elle n’utilise jamais de période',
        'L’EMA réagit plus vite car les données récentes ont un poids plus important.',
        0,
      ),
      q(
        'Pourquoi les croisements de moyennes donnent-ils beaucoup de faux signaux en marché latéral ?',
        'Parce que le prix oscille autour des moyennes sans tendance claire',
        'Parce que les moyennes sont interdites en marché latéral',
        'Parce que les volumes sont toujours nuls',
        'Sans tendance, les croisements se répètent sans suite directionnelle.',
        0,
      ),
    ],
    summary: ['La moyenne mobile lisse les prix pour révéler la tendance.', 'L’EMA réagit plus vite que la SMA.', 'Les croisements sont peu fiables sans tendance.'],
    keyTerms: [
      { term: 'Moyenne mobile', definition: 'Moyenne des N derniers cours, recalculée à chaque nouvelle clôture.' },
      { term: 'Marché latéral', definition: 'Marché sans tendance nette, où le prix évolue dans une fourchette.' },
    ],
  }),
  L({
    id: 'm9-l2',
    moduleId: 'indicators',
    title: 'RSI : jauger la dynamique sans automatisme',
    shortDescription: 'Comprendre le RSI, le surachat et la survente.',
    intro:
      'Le RSI (Relative Strength Index) est un indicateur borné entre 0 et 100 qui compare l’ampleur des hausses récentes à celle des baisses. Au-dessus de 70, on parle souvent de surachat ; sous 30, de survente. Ce ne sont pas des signaux automatiques.',
    sections: [
      {
        title: 'Ce que mesure vraiment le RSI',
        body: [
          'Un RSI élevé signifie que les hausses récentes sont plus fortes que les baisses sur la période. Dans une tendance forte, le RSI peut rester au-dessus de 70 longtemps sans que le prix baisse : c’est la force du mouvement, pas une invitation à vendre.',
        ],
      },
      {
        title: 'Divergences et contexte',
        body: [
          'Une divergence apparaît quand le prix fait un nouveau plus haut alors que le RSI, lui, plafonne plus bas : la dynamique s’essouffle. C’est un indice à confirmer par la structure de prix et le volume.',
          'Utiliser deux ou trois indicateurs qui mesurent la même chose n’ajoute pas de l’information : préférer un indicateur de tendance, un de dynamique et une lecture du prix.',
        ],
        bullets: ['RSI > 70 : hausses fortes récentes, pas forcément un sommet.', 'RSI < 30 : baisses fortes récentes, pas forcément un point bas.', 'Une divergence signale un essoufflement à confirmer.'],
      },
    ],
    example: {
      title: 'Exemple : RSI à 80 dans une tendance haussière',
      body: [
        'Un titre monte régulièrement depuis des semaines avec un RSI à 80. Vendre parce que « 80 = surachat » ferait sortir d’une tendance qui continue.',
        'En revanche, si le prix fait un nouveau sommet alors que le RSI retombe à 65, la divergence justifie de surveiller un retournement et de resserrer le stop.',
      ],
      takeaway: 'Le RSI décrit la force récente du mouvement ; il ne se lit pas sans le contexte de tendance.',
    },
    exercise: ex(
      'Le RSI d’un titre en forte tendance haussière reste à 78 pendant plusieurs semaines. Quelle interprétation est la plus juste ?',
      'La hausse récente est forte ; tant que la tendance et la structure tiennent, ce n’est pas un signal de vente automatique',
      'Il faut vendre immédiatement car 78 dépasse 70',
      'Le prix va forcément baisser demain',
      'En tendance forte, un RSI élevé peut durer : il mesure la puissance des hausses récentes.',
      'Exact : le RSI se lit avec la tendance, pas seul.',
    ),
    quiz: [
      q(
        'Un RSI au-dessus de 70 indique généralement que…',
        'les hausses récentes sont plus fortes que les baisses récentes',
        'le prix est garanti de baisser',
        'l’action ne verse pas de dividende',
        'Le RSI compare la force des hausses et des baisses sur une période.',
        0,
      ),
      q(
        'Une divergence baissière apparaît lorsque…',
        'le prix fait un nouveau sommet mais le RSI plafonne plus bas',
        'le prix et le RSI montent ensemble',
        'le volume double à chaque séance',
        'Le prix monte mais la dynamique mesurée par le RSI ne suit plus : le mouvement s’essouffle.',
        0,
      ),
    ],
    summary: ['Le RSI mesure la force relative des hausses et des baisses.', 'Surachat et survente ne sont pas des signaux automatiques.', 'Les divergences signalent un essoufflement à confirmer.'],
    keyTerms: [
      { term: 'RSI', definition: 'Indicateur borné de 0 à 100 comparant l’ampleur des hausses et des baisses récentes.' },
      { term: 'Divergence', definition: 'Écart entre le prix et un indicateur, par exemple un nouveau sommet du prix non confirmé par le RSI.' },
    ],
  }),
  createDrill('expectancy', { id: 'm9-l3', moduleId: 'indicators', title: 'Atelier : espérance et indicateurs de performance', seed: 903 }),
  createDrill('compound', { id: 'm9-l4', moduleId: 'indicators', title: 'Atelier : croissance d’un capital dans le temps', seed: 904 }),
  createDrill('pnl', { id: 'm9-l5', moduleId: 'indicators', title: 'Atelier : résultat net, du signal à la sortie', seed: 905 }),
];

export const CURRICULUM_2_MODULES = modules;
export const CURRICULUM_2_LESSONS = lessons;
