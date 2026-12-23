import type { CourseModule, Lesson } from '../../types';
import { ex, lesson as L, q } from './builders';
import { createDrill } from './drills';

const modules: CourseModule[] = [
  {
    id: 'costs-tax',
    order: 19,
    title: 'Frais, fiscalité et rendement net',
    shortTitle: 'Coûts & fisc',
    description: 'Spread, frais de gestion, change et principes généraux de fiscalité.',
    illustration: 'scenario',
  },
  {
    id: 'algo',
    order: 20,
    title: 'Trading algorithmique',
    shortTitle: 'Algo',
    description: 'Règles automatiques, backtest et surapprentissage : ce que l’algorithme peut et ne peut pas faire.',
    illustration: 'indicators',
  },
  {
    id: 'security',
    order: 21,
    title: 'Sécurité et arnaques',
    shortTitle: 'Sécurité',
    description: 'Reconnaître les promesses frauduleuses et protéger ses comptes.',
    illustration: 'thinking',
  },
];

const lessons: Lesson[] = [
  // ── Unité 19 : Frais, fiscalité et rendement net ─────────────────────────
  L({
    id: 'm19-l1',
    moduleId: 'costs-tax',
    title: 'Les frais cachés qui rognent le rendement',
    shortDescription: 'Repérer tous les coûts : courtage, spread, gestion, change.',
    intro:
      'Le rendement affiché n’est jamais le rendement encaissé. Entre le prix affiché et le résultat final s’empilent les frais de courtage, le spread, les frais de gestion, les coûts de change et les éventuelles taxes.',
    sections: [
      {
        title: 'Des coûts visibles et invisibles',
        body: [
          'Les frais de courtage sont visibles sur le relevé. Le spread et le glissement le sont moins : ils sont intégrés au prix d’exécution. Les frais de gestion d’un ETF sont prélevés chaque année, et le change ajoute un coût quand on investit dans une autre devise.',
        ],
      },
      {
        title: 'Regarder le rendement net',
        body: [
          'Un investissement qui rapporte 3 % brut avec 1 % de frais annuels ne laisse que 2 % net. Pour un trader actif, 0,20 % d’aller-retour répété 50 fois par an représente 10 % du capital engagé avant même de gagner le moindre euro.',
          'Avant de comparer deux stratégies, ramenez toujours leurs performances nettes de tous les frais. Une stratégie plus « active » n’est utile que si le gain supplémentaire dépasse le coût supplémentaire.',
        ],
        bullets: ['Additionnez courtage, spread, gestion et change.', 'Un aller-retour fréquent multiplie les coûts.', 'Comparez toujours les performances nettes.'],
      },
    ],
    example: {
      title: 'Exemple : 50 allers-retours par an',
      body: [
        'Vous faites 50 allers-retours sur un portefeuille de 10 000 €. À 0,20 % de coût par aller-retour (frais et spread), le coût annuel est de 50 × 0,20 % × 10 000 € = 1 000 €.',
        'Il faut donc gagner au moins 1 000 € avant de commencer à créer de la valeur.',
      ],
      takeaway: 'Les coûts répétés sont l’ennemi silencieux du rendement.',
    },
    exercise: ex(
      'Un portefeuille fait 50 allers-retours par an avec un coût total de 0,20 % par aller-retour. Quel est le coût annuel en pourcentage du capital ?',
      '10 % du capital',
      '0,20 % du capital',
      '2 % du capital',
      '50 × 0,20 % = 10 % du capital, quel que soit le montant.',
      'Exact : 50 × 0,20 % = 10 %.',
    ),
    quiz: [
      q(
        'Lequel de ces coûts est le moins visible sur un relevé ?',
        'Le spread intégré au prix d’exécution',
        'Les frais de courtage prélevés séparément',
        'Les abonnements affichés',
        'Le spread ne figure pas comme une ligne de frais : il est inclus dans le prix.',
        0,
      ),
      q(
        'Pourquoi un trader très actif doit-il surveiller ses coûts de près ?',
        'Parce que chaque aller-retour ajoute des frais qui peuvent dépasser le gain de la stratégie',
        'Parce que les frais baissent avec le nombre d’opérations',
        'Parce que les impôts n’existent que pour les traders actifs',
        'La fréquence multiplie les coûts fixes en pourcentage : le net peut devenir négatif.',
        0,
      ),
    ],
    summary: ['Les frais visibles et invisibles se cumulent.', 'La fréquence des opérations amplifie le coût total.', 'Seule la performance nette permet de comparer deux stratégies.'],
    keyTerms: [
      { term: 'Rendement net', definition: 'Performance obtenue après déduction de tous les frais et taxes.' },
      { term: 'Frais de gestion', definition: 'Frais annuels prélevés par un fonds ou un ETF sur l’encours.' },
    ],
  }),
  L({
    id: 'm19-l2',
    moduleId: 'costs-tax',
    title: 'Fiscalité des plus-values : les grands principes',
    shortDescription: 'Comprendre l’imposition sans se substituer à un professionnel.',
    intro:
      'Les gains sur les marchés peuvent être imposés. Les règles dépendent du pays, du type d’actif, de la durée de détention et du compte utilisé. Cette leçon donne des principes généraux ; elle ne remplace pas un conseil fiscal personnalisé.',
    sections: [
      {
        title: 'Quand l’impôt apparaît-il ?',
        body: [
          'Dans la plupart des systèmes, la plus-value n’est imposable qu’au moment de la vente (ou du rachat), pas quand le cours monte simplement. Les dividendes, eux, peuvent être imposés au moment où ils sont versés.',
          'Une moins-value peut parfois réduire l’impôt sur les plus-values de l’année, selon les règles locales. Les exemples de ce parcours sont purement pédagogiques et ne génèrent aucune fiscalité réelle.',
        ],
      },
      {
        title: 'Durée, enveloppe et déclaration',
        body: [
          'Certaines enveloppes (par exemple un compte de titres ordinaire, une assurance-vie ou un plan d’épargne retraite selon le pays) ont des règles différentes. La durée de détention peut aussi modifier le taux applicable.',
          'Conservez vos relevés, notez les dates d’achat et de vente et renseignez votre déclaration avec des informations exactes. En cas de doute, adressez-vous à un professionnel ou à l’administration.',
        ],
        bullets: ['Plus-value imposable souvent à la vente, pas avant.', 'Dividendes imposables lorsqu’ils sont versés.', 'Les règles dépendent de votre pays et du compte utilisé : vérifiez auprès d’un professionnel.'],
      },
    ],
    example: {
      title: 'Exemple : plus-value latente et plus-value réalisée',
      body: [
        'Vous achetez des actions 2 000 € et elles valent 3 000 €. La plus-value de 1 000 € est latente : aucun impôt n’est encore dû si vous ne vendez pas.',
        'Si vous vendez, la plus-value devient réalisée et entre dans le calcul fiscal de l’année, selon les règles applicables.',
      ],
      takeaway: 'Tant que l’on n’a pas vendu, la plus-value n’est pas encore réalisée au sens fiscal.',
    },
    exercise: ex(
      'Vous détenez une action achetée 1 000 € qui vaut maintenant 1 300 € et vous ne vendez pas. Que peut-on dire de la plus-value ?',
      'Elle est latente : elle n’est généralement pas imposable tant que la vente n’a pas eu lieu',
      'Elle est immédiatement imposable chaque jour',
      'Elle est obligatoirement exonérée après 1 mois',
      'La plus-value latente n’est pas réalisée : l’imposition intervient généralement à la vente.',
      'Exact : seule la plus-value réalisée est en principe imposée.',
    ),
    quiz: [
      q(
        'Une plus-value latente devient généralement imposable…',
        'au moment de la vente de l’actif',
        'chaque fois que le cours monte',
        'uniquement quand le cours baisse',
        'La fiscalité se déclenche en principe lors de la cession, pas à chaque variation.',
        0,
      ),
      q(
        'Pourquoi cette leçon ne peut-elle pas donner de consigne fiscale personnalisée ?',
        'Parce que les règles dépendent du pays, du type de compte et de la situation de chacun',
        'Parce que la fiscalité n’existe pas dans la finance',
        'Parce que les actions ne sont jamais imposées',
        'La fiscalité est spécifique à chaque situation : consultez un professionnel ou l’administration.',
        0,
      ),
    ],
    summary: ['La plus-value est en principe imposée lors de la vente.', 'Les dividendes peuvent être imposés lors de leur versement.', 'Les règles varient selon le pays et le compte : demandez un avis professionnel.'],
    keyTerms: [
      { term: 'Plus-value latente', definition: 'Gain non encore réalisé, tant que l’actif n’a pas été vendu.' },
      { term: 'Plus-value réalisée', definition: 'Gain effectivement encaissé lors d’une vente.' },
    ],
  }),
  createDrill('fees', { id: 'm19-l3', moduleId: 'costs-tax', title: 'Atelier : frais réels d’une opération', seed: 1903 }),
  createDrill('compound', { id: 'm19-l4', moduleId: 'costs-tax', title: 'Atelier : capitalisation composée d’un portefeuille', seed: 1904 }),
  createDrill('pnl', { id: 'm19-l5', moduleId: 'costs-tax', title: 'Atelier : résultat net et seuil de rentabilité', seed: 1905 }),

  // ── Unité 20 : Trading algorithmique ─────────────────────────────────────
  L({
    id: 'm20-l1',
    moduleId: 'algo',
    title: 'Automatiser des règles simples sans magie',
    shortDescription: 'Ce qu’un algorithme fait bien, et ce qu’il ne peut pas inventer.',
    intro:
      'Un algorithme de trading exécute mécaniquement des règles définies à l’avance. Il supprime l’hésitation et la fatigue, mais il n’invente aucun avantage : une mauvaise règle automatisée reste une mauvaise règle.',
    sections: [
      {
        title: 'Ce que l’algorithme apporte',
        body: [
          'Il applique le plan sans émotion : entrée, stop, taille, heure d’exécution. Il permet aussi de tester ce plan sur des données passées (backtest) et de suivre précisément les résultats.',
        ],
      },
      {
        title: 'Ce qu’il n’apporte pas',
        body: [
          'Un algorithme ne connaît ni les crises futures, ni les changements de régime de marché. S’il est trop complexe ou optimisé sur des données passées, il s’adapte au bruit et échoue en conditions réelles.',
          'Avant toute automatisation, il faut des règles claires, des coûts réalistes et une validation sur une période non utilisée pour la mise au point.',
        ],
        bullets: ['L’algorithme exécute sans émotion.', 'Il n’invente pas de rentabilité.', 'Règles simples et robustes > modèle complexe.'],
      },
    ],
    example: {
      title: 'Exemple : automatiser une moyenne mobile',
      body: [
        'Règle : acheter quand la moyenne 20 jours dépasse la moyenne 50 jours, vendre au croisement inverse, avec un stop de 5 %.',
        'C’est une règle simple et testable. Son résultat dépendra des marchés traversés et des coûts, pas de la vitesse d’exécution.',
      ],
      takeaway: 'L’automatisation reproduit fidèlement un plan ; elle ne le rend pas intelligent à votre place.',
    },
    exercise: ex(
      'Que peut apporter l’automatisation d’une stratégie ?',
      'L’exécution disciplinée des règles et la possibilité de tester la stratégie sur des données passées',
      'La garantie de gagner de l’argent',
      'La suppression de tous les risques de marché',
      'L’algorithme exécute et teste des règles, mais ne supprime ni le risque ni les pertes.',
      'Exact : l’algorithme apporte discipline et test, pas certitude.',
    ),
    quiz: [
      q(
        'Un algorithme de trading…',
        'applique mécaniquement des règles définies à l’avance',
        'prévoit l’avenir avec certitude',
        'fonctionne sans règles',
        'Il exécute des règles ; leur qualité détermine le résultat.',
        0,
      ),
      q(
        'Pourquoi une stratégie automatisée peut-elle perdre de l’argent ?',
        'Parce que les règles peuvent être mauvaises ou inadaptées au marché actuel',
        'Parce que les ordres automatiques sont toujours refusés',
        'Parce que le marché interdit les algorithmes',
        'Automatiser ne corrige pas une règle sans avantage ou devenue inadaptée.',
        0,
      ),
    ],
    summary: ['L’algorithme exécute un plan sans émotion.', 'Il n’ajoute aucun avantage si les règles sont mauvaises.', 'Règles simples et coûts réalistes sont la base d’un backtest utile.'],
    keyTerms: [
      { term: 'Trading algorithmique', definition: 'Exécution automatique d’ordres selon des règles programmées.' },
      { term: 'Règle mécanique', definition: 'Condition d’entrée ou de sortie définie sans interprétation subjective.' },
    ],
  }),
  L({
    id: 'm20-l2',
    moduleId: 'algo',
    title: 'Backtest et surapprentissage',
    shortDescription: 'Pourquoi une courbe parfaite dans le passé échoue souvent en réel.',
    intro:
      'Un backtest rejoue une stratégie sur des données historiques. Il est indispensable, mais il peut mentir : en ajustant les paramètres jusqu’à obtenir une courbe parfaite, on obtient un modèle qui a appris le passé par cœur sans rien comprendre.',
    sections: [
      {
        title: 'Le surapprentissage',
        body: [
          'Si vous testez des centaines de combinaisons de paramètres, certaines brillent par hasard sur l’historique. C’est le surapprentissage (overfitting) : la stratégie décrit le bruit des données passées et se casse dès que le marché change.',
          'Pour limiter ce biais, gardez des données de validation que vous n’utilisez pas pour régler la stratégie, préférez des règles simples et testez sur plusieurs périodes et plusieurs marchés.',
        ],
      },
      {
        title: 'Des coûts réalistes',
        body: [
          'Un backtest sans frais, sans spread ni glissement est presque toujours trop optimiste. Sur les stratégies à haute fréquence, ces coûts peuvent transformer un gain théorique en perte. Ajoutez aussi une marge de sécurité pour les périodes de stress.',
        ],
        bullets: ['Trop de paramètres = surapprentissage.', 'Utilisez des données de validation séparées.', 'Intégrez frais, spread et glissement.'],
      },
    ],
    example: {
      title: 'Exemple : 200 euros de frais oubliés',
      body: [
        'Un backtest affiche 8 % de rendement annuel sans frais. La stratégie fait 150 allers-retours par an pour 0,15 % de coût unitaire.',
        'Coût annuel estimé : 150 × 0,15 % = 22,5 % du capital. Le rendement net devient très négatif : la stratégie n’est pas viable.',
      ],
      takeaway: 'Un backtest sans coûts réalistes ne dit rien de la performance future.',
    },
    exercise: ex(
      'Vous testez 500 variantes d’une stratégie et choisissez celle qui a le meilleur résultat historique. Quel risque principal prenez-vous ?',
      'Le surapprentissage : la meilleure variante peut devoir sa performance au hasard des données passées',
      'Aucun risque : plus de tests garantissent la robustesse',
      'Le risque de payer trop d’impôts',
      'Multiplier les tests sans validation séparée sélectionne souvent le hasard.',
      'Exact : l’overfitting est le piège classique du backtest.',
    ),
    quiz: [
      q(
        'Le surapprentissage (overfitting) consiste à…',
        'ajuster une stratégie si finement au passé qu’elle capture du bruit et échoue ensuite',
        'tester une stratégie sur une seule période',
        'supprimer les frais du backtest',
        'Le modèle mémorise des régularités sans valeur prédictive.',
        0,
      ),
      q(
        'Quelle précaution réduit le surapprentissage ?',
        'Valider la stratégie sur des données non utilisées pour la régler',
        'Ajouter encore plus de paramètres',
        'Ignorer les frais de transaction',
        'Une validation hors échantillon montre si la règle généralise au-delà des données d’ajustement.',
        0,
      ),
    ],
    summary: ['Le backtest peut être trompeur s’il est trop optimisé.', 'Le surapprentissage capture le bruit du passé.', 'Validez hors échantillon avec des coûts réalistes.'],
    keyTerms: [
      { term: 'Backtest', definition: 'Test d’une stratégie sur des données de marché passées.' },
      { term: 'Surapprentissage', definition: 'Ajustement excessif au passé qui dégrade la performance hors échantillon.' },
    ],
  }),
  createDrill('expectancy', { id: 'm20-l3', moduleId: 'algo', title: 'Atelier : espérance d’une règle mécanique', seed: 2003 }),
  createDrill('fees', { id: 'm20-l4', moduleId: 'algo', title: 'Atelier : coûts d’une stratégie fréquente', seed: 2004 }),
  createDrill('drawdown', { id: 'm20-l5', moduleId: 'algo', title: 'Atelier : drawdown d’une série automatique', seed: 2005 }),

  // ── Unité 21 : Sécurité et arnaques ──────────────────────────────────────
  L({
    id: 'm21-l1',
    moduleId: 'security',
    title: 'Reconnaître les promesses de rendement garanti',
    shortDescription: 'Déceler les signaux d’alerte des systèmes frauduleux.',
    intro:
      'Les arnaques financières promettent souvent la même chose : un rendement élevé, régulier et « sans risque ». En finance, rendement et risque vont de pair : une promesse de gain garanti et élevé est un signal d’alerte majeur.',
    sections: [
      {
        title: 'Les signaux d’alerte classiques',
        body: [
          'Rendement fixe de plusieurs pourcents par mois, absence de perte, pression au recrutement de nouveaux membres, absence d’agrément, retrait des fonds difficile jusqu’à « l’ouverture » d’un palier : ces schémas évoquent une pyramide de Ponzi, où les anciens sont payés avec l’argent des nouveaux.',
        ],
      },
      {
        title: 'Vérifier avant d’investir',
        body: [
          'Vérifiez l’identité de la société, son enregistrement auprès des autorités compétentes et la lisibilité des risques dans les documents. Méfiez-vous des comptes de démonstration truqués qui affichent des gains parfaits et des virements entre proches comme seule preuve.',
          'Si vous ne comprenez pas d’où vient le rendement, ne mettez pas d’argent. Un rendement doit toujours pouvoir s’expliquer par un risque ou une activité économique réelle.',
        ],
        bullets: ['Gain élevé et garanti = contradiction.', 'Méfiance devant le recrutement de nouveaux investisseurs.', 'Vérifiez l’enregistrement et la compréhension du rendement.'],
      },
    ],
    example: {
      title: 'Exemple : 10 % par mois « sans risque »',
      body: [
        'Un placement promet 10 % par mois. Sur un an, 1 000 € deviendraient plus de 3 100 €, et sur deux ans plus de 9 800 €, sans aucune perte.',
        'Aucun placement réel ne garantit cela. Si les premiers retraits sont payés, l’argent vient souvent des victimes suivantes.',
      ],
      takeaway: 'Une promesse de rendement élevé sans perte possible est le signe d’une arnaque, pas d’une opportunité.',
    },
    exercise: ex(
      'Un site promet 8 % par mois garantis sans risque. Quelle est la bonne réaction ?',
      'Refuser : un rendement élevé garanti sans risque est un signal d’alerte d’arnaque',
      'Investir une petite somme pour tester',
      'Investir tout son capital le plus vite possible',
      'Le couple rendement/risque rend cette promesse invraisemblable : ne jamais investir à l’aveugle.',
      'Exact : une promesse « sans risque » à 8 % par mois est frauduleuse.',
    ),
    quiz: [
      q(
        'Un schéma de Ponzi fonctionne…',
        'en payant les premiers investisseurs avec l’argent des nouveaux entrants',
        'grâce à un rendement réel exceptionnel et garanti',
        'en investissant dans des obligations d’État',
        'Aucune activité réelle ne finance les rendements : le système s’effondre quand les entrées ralentissent.',
        0,
      ),
      q(
        'Quel est le meilleur moyen de vérifier un placement avant d’investir ?',
        'Comprendre l’origine du rendement et vérifier l’enregistrement de la société auprès des autorités compétentes',
        'Demander une capture d’écran des gains à un ami',
        'Se fier au nombre de vues de la publicité',
        'La transparence sur le risque et l’origine du rendement est essentielle.',
        0,
      ),
    ],
    summary: ['Un rendement élevé garanti sans risque est un signal d’alerte.', 'Les schémas de Ponzi paient les anciens avec l’argent des nouveaux.', 'Vérifiez l’enregistrement et comprenez l’origine du rendement.'],
    keyTerms: [
      { term: 'Pyramide de Ponzi', definition: 'Système frauduleux qui rémunère les anciens investisseurs avec les fonds des nouveaux.' },
      { term: 'Signal d’alerte', definition: 'Indice anormal (rendement garanti, pression, opacité) qui doit faire renoncer à un investissement.' },
    ],
  }),
  L({
    id: 'm21-l2',
    moduleId: 'security',
    title: 'Protéger ses comptes : 2FA, hameçonnage et clés',
    shortDescription: 'Les réflexes simples qui évitent de se faire voler ses accès.',
    intro:
      'La plupart des pertes liées à la sécurité ne viennent pas d’un piratage sophistiqué, mais d’un mot de passe réutilisé, d’un faux e-mail ou d’une clé partagée. Quelques réflexes réduisent fortement le risque.',
    sections: [
      {
        title: 'Mot de passe et double authentification',
        body: [
          'Utilisez un mot de passe unique et long par service, idéalement géré par un gestionnaire de mots de passe. Activez la double authentification (2FA) : une application d’authentification est préférable au SMS, vulnérable au détournement de carte SIM.',
        ],
      },
      {
        title: 'Hameçonnage et ingénierie sociale',
        body: [
          'Les escrocs créent de faux sites ou de faux messages imitant votre courtier ou votre plateforme. Vérifiez l’adresse du site, tapez-la vous-même et ne cliquez jamais sur un lien reçu par message pour vous connecter. Un service légitime ne vous demandera jamais votre mot de passe, votre code 2FA ni votre clé privée.',
        ],
        bullets: ['Mot de passe unique + gestionnaire de mots de passe.', '2FA par application plutôt que par SMS.', 'Ne jamais communiquer mot de passe, code 2FA ou clé privée.'],
      },
    ],
    example: {
      title: 'Exemple : un faux e-mail « vérifiez votre compte »',
      body: [
        'Un message ressemble à s’en méprendre à votre courtier et demande de cliquer pour « confirmer une opération suspecte ». Le lien mène à un faux site qui récupère vos identifiants.',
        'En tapant vous-même l’adresse du courtier et en activant la 2FA, l’attaque échoue.',
      ],
      takeaway: 'La prudence sur les liens et le partage des codes est votre première défense.',
    },
    exercise: ex(
      'Vous recevez un message soi-disant de votre plateforme demandant votre code de double authentification pour « débloquer un virement ». Que faites-vous ?',
      'Vous ne répondez pas et vous contactez la plateforme par vous-même : aucun service légitime ne demande ce code',
      'Vous envoyez le code rapidement',
      'Vous cliquez sur le lien et saisissez votre mot de passe',
      'Les codes 2FA et mots de passe ne doivent jamais être partagés : c’est une tentative de fraude.',
      'Exact : ne jamais partager ses codes de sécurité.',
    ),
    quiz: [
      q(
        'Quelle double authentification est généralement considérée comme plus sûre ?',
        'Une application d’authentification',
        'Un code envoyé par SMS',
        'Aucune protection',
        'Le SMS peut être détourné par un changement de carte SIM ; une application génère un code local.',
        0,
      ),
      q(
        'Un site légitime vous demande votre clé privée pour « vérifier votre wallet » : c’est…',
        'une tentative d’arnaque à refuser immédiatement',
        'une procédure normale de sécurité',
        'une obligation légale',
        'Personne ne doit jamais demander votre clé privée : quiconque la possède contrôle vos actifs.',
        0,
      ),
    ],
    summary: ['Mot de passe unique et 2FA par application protègent les comptes.', 'Ne jamais cliquer sur un lien de connexion reçu par message.', 'Mot de passe, code 2FA et clé privée ne se partagent jamais.'],
    keyTerms: [
      { term: 'Hameçonnage (phishing)', definition: 'Fraude qui imite un service connu pour obtenir vos identifiants ou vos codes.' },
      { term: 'Double authentification (2FA)', definition: 'Deuxième preuve d’identité en plus du mot de passe, souvent un code à usage unique.' },
    ],
  }),
  createDrill('compound', { id: 'm21-l3', moduleId: 'security', title: 'Atelier : taux composé et promesse de rendement', seed: 2103 }),
  createDrill('drawdown', { id: 'm21-l4', moduleId: 'security', title: 'Atelier : mesurer le risque d’une perte', seed: 2104 }),
  createDrill('fees', { id: 'm21-l5', moduleId: 'security', title: 'Atelier : frais cachés dans une offre « gratuite »', seed: 2105 }),
];

export const CURRICULUM_6_MODULES = modules;
export const CURRICULUM_6_LESSONS = lessons;
