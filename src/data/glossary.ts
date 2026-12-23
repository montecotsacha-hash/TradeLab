import type { GlossaryTerm } from '../types';
import { normalizeText } from '../utils/text';

const TERMS: Omit<GlossaryTerm, 'id'>[] = [
  { term: 'Action', definition: "Titre de propriété représentant une fraction du capital d'une entreprise." },
  { term: 'Dividende', definition: "Part du bénéfice qu'une entreprise peut décider de verser à ses actionnaires." },
  { term: 'Capitalisation', definition: "Valeur totale d'une entreprise en Bourse : cours de l'action multiplié par le nombre d'actions." },
  { term: 'Blockchain', definition: "Registre numérique partagé où les transactions sont enregistrées en blocs chaînés." },
  { term: 'Volatilité', definition: "Amplitude des variations du prix d'un actif sur une période donnée." },
  { term: 'Contrat intelligent', definition: "Programme exécuté automatiquement sur une blockchain lorsque des conditions sont remplies." },
  { term: 'Forex', definition: "Marché mondial des changes où s'échangent les devises." },
  { term: 'Devise de base', definition: "Première devise d'une paire ; sa valeur est exprimée dans la seconde devise." },
  { term: 'Liquidité', definition: "Facilité à acheter ou vendre un actif sans faire fortement bouger son prix." },
  { term: 'Indice boursier', definition: "Mesure de la performance d'un panier d'actions selon des règles de composition et de pondération." },
  { term: 'ETF', definition: "Fonds négocié en Bourse qui cherche généralement à répliquer un indice." },
  { term: 'Pondération', definition: "Poids attribué à chaque composant dans le calcul d'un indice." },
  { term: 'Matière première', definition: "Ressource de base non transformée échangée sur les marchés mondiaux." },
  { term: 'Contrat à terme', definition: "Contrat standardisé d'achat ou de vente d'un actif à une date et un prix fixés (future)." },
  { term: 'Once troy', definition: "Unité de masse utilisée pour les métaux précieux, valant environ 31,1 grammes." },
  { term: 'Position longue', definition: "Position qui gagne lorsque le prix de l'actif monte, après un achat." },
  { term: 'Position au comptant', definition: "Achat ou vente d'un actif payé et livré immédiatement, sans effet de levier." },
  { term: 'Résultat réalisé', definition: "Gain ou perte effectivement constaté lors de la clôture totale ou partielle d'une position." },
  { term: "Prix d'entrée", definition: "Prix auquel une position a été ouverte à l'achat." },
  { term: 'Prix de sortie', definition: "Prix auquel tout ou partie d'une position est vendu." },
  { term: 'Performance', definition: "Résultat rapporté au montant investi, exprimé en pourcentage." },
  { term: 'Ordre au marché', definition: "Ordre d'achat ou de vente exécuté immédiatement au meilleur prix disponible." },
  { term: 'Glissement', definition: "Écart entre le prix attendu et le prix effectivement obtenu lors de l'exécution (slippage)." },
  { term: 'Spread', definition: "Écart entre le meilleur prix d'achat et le meilleur prix de vente à un instant donné." },
  { term: 'Ordre limite', definition: "Ordre d'achat avec un prix maximum ou de vente avec un prix minimum." },
  { term: "Carnet d'ordres", definition: "Liste des ordres d'achat et de vente en attente sur un marché." },
  { term: 'Exécution', definition: "Réalisation effective d'une transaction lorsque deux ordres compatibles se rencontrent." },
  { term: 'Rendement', definition: "Variation en pourcentage de la valeur d'un actif entre deux dates." },
  { term: 'Écart-type', definition: "Mesure statistique de la dispersion des rendements autour de leur moyenne." },
  { term: 'Chandelier japonais', definition: "Représentation graphique des quatre prix clés d'une période : ouverture, plus haut, plus bas, clôture." },
  { term: 'Mèche', definition: "Trait au-dessus ou au-dessous du corps d'un chandelier montrant le plus haut ou le plus bas atteint (ombre)." },
  { term: 'Unité de temps', definition: "Durée couverte par chaque bougie : 1 minute, 1 heure, 1 jour, etc." },
  { term: 'Support', definition: "Zone sous le prix où la demande a tendance à soutenir les cours." },
  { term: 'Résistance', definition: "Zone au-dessus du prix où l'offre a tendance à faire reculer les cours." },
  { term: 'Fausse cassure', definition: "Franchissement bref d'un niveau suivi d'un retour rapide de l'autre côté." },
  { term: 'Tendance', definition: "Direction générale d'un marché, repérée par la structure des sommets et des creux." },
  { term: 'Range', definition: "Zone de fluctuation latérale entre un support et une résistance." },
  { term: 'Correction', definition: "Mouvement temporaire contraire à la tendance principale." },
  { term: 'Volume', definition: "Quantité d'un actif échangée sur une période donnée." },
  { term: 'Pic de volume', definition: "Volume exceptionnellement élevé par rapport aux périodes précédentes." },
  { term: 'Confirmation', definition: "Élément supplémentaire qui renforce la crédibilité d'un signal, sans le garantir." },
  { term: 'Indicateur technique', definition: "Calcul dérivé des prix ou volumes passés pour aider à lire le marché." },
  { term: 'Moyenne mobile', definition: "Moyenne des N dernières clôtures, recalculée à chaque nouvelle période." },
  { term: 'RSI', definition: "Oscillateur de 0 à 100 comparant la force des hausses et des baisses récentes." },
  { term: 'Capital', definition: "Ensemble des ressources affectées au portefeuille : liquidités et valeur des positions." },
  { term: 'Risque par opération', definition: "Perte maximale acceptée sur une opération, souvent exprimée en pourcentage du capital." },
  { term: 'Drawdown', definition: "Baisse du portefeuille depuis son plus haut niveau atteint." },
  { term: 'Taille de position', definition: "Quantité d'un actif achetée ou vendue pour une opération." },
  { term: 'Distance au stop', definition: "Écart entre le prix d'entrée et le niveau du stop-loss." },
  { term: 'Stop-loss', definition: "Niveau ou ordre qui clôture une position pour limiter une perte." },
  { term: 'Take-profit', definition: "Niveau ou ordre qui clôture une position pour concrétiser un gain objectif." },
  { term: 'Gap', definition: "Écart de prix important entre la clôture d'une séance et l'ouverture suivante." },
  { term: 'Ratio risque/rendement', definition: "Comparaison entre le risque pris et le gain potentiel d'une opération." },
  { term: 'Taux de réussite', definition: "Proportion d'opérations gagnantes parmi les opérations clôturées." },
  { term: 'Objectif', definition: "Niveau de prix visé pour clôturer une position en gain (take-profit)." },
  { term: 'Diversification', definition: "Répartition du capital entre plusieurs actifs pour réduire le risque spécifique." },
  { term: 'Corrélation', definition: "Tendance de deux actifs à évoluer dans le même sens ou en sens opposé." },
  { term: 'Risque spécifique', definition: "Risque propre à une entreprise ou un actif, réductible par la diversification." },
  { term: 'Effet de levier', definition: "Mécanisme permettant de contrôler une exposition supérieure à son capital." },
  { term: 'Marge', definition: "Montant de garantie exigé pour maintenir une position à effet de levier." },
  { term: 'Appel de marge', definition: "Demande de fonds supplémentaires ou fermeture forcée lorsque la garantie devient insuffisante." },
  { term: 'FOMO', definition: "Peur de manquer une opportunité, qui pousse à agir précipitamment." },
  { term: 'Scénario', definition: "Hypothèse de travail avec ses conditions de validation et d'invalidation." },
  { term: 'Invalidation', definition: "Événement ou niveau de prix qui remet en cause le scénario initial." },
  { term: 'Résultat net', definition: "Gain ou perte après déduction de tous les frais et ajustements." },
  { term: 'Coût total', definition: "Montant brut d'un achat augmenté des frais payés." },
  { term: 'Discipline', definition: "Capacité à appliquer le plan défini avant l'opération, surtout quand le marché va contre." },
  { term: 'Frais simulés', definition: "Frais virtuels de 0,10 % appliqués à chaque opération TradeLab pour apprendre à les intégrer." },
  { term: 'Conversion de devise', definition: "Opération consistant à convertir un montant d'une devise dans une autre à l'aide d'un taux de change." },
  // ── Parcours avancé (unités 6 à 30) ─────────────────────────────────────
  { term: "2FA", definition: "Double authentification : deuxième vérification d’identité en plus du mot de passe." },
  { term: "AMF", definition: "Autorité des marchés financiers : régulateur français qui enregistre et contrôle les acteurs du marché." },
  { term: "Attentes du marché", definition: "Prévisions de résultats déjà intégrées dans le cours par les investisseurs." },
  { term: "Avantage concurrentiel", definition: "Atout durable qui protège une entreprise de la concurrence et soutient ses marges." },
  { term: "BPA", definition: "Bénéfice net par action, obtenu en divisant le bénéfice par le nombre d’actions." },
  { term: "Backtest", definition: "Test d’une stratégie sur des données de marché passées." },
  { term: "Biais de sélection", definition: "Tendance à ne retenir que les résultats favorables, qui fausse l’analyse." },
  { term: "Biais émotionnel", definition: "Erreur de décision causée par une émotion comme la peur, la colère ou l’euphorie." },
  { term: "Bulle spéculative", definition: "Hausse excessive et durable d’un prix, alimentée par l’anticipation de reventes à un prix supérieur." },
  { term: "Bénéfice par action", definition: "Bénéfice net divisé par le nombre d’actions en circulation." },
  { term: "Calendrier économique", definition: "Liste datée des publications de statistiques et décisions susceptibles de faire bouger les marchés." },
  { term: "Capitalisation boursière", definition: "Valeur totale d’une entreprise en Bourse : cours × nombre d’actions." },
  { term: "Cassure", definition: "Dépassement confirmé d’un niveau de résistance ou de support." },
  { term: "Chiffre d’affaires", definition: "Total des ventes réalisées par une entreprise sur une période." },
  { term: "Choc d’offre", definition: "Perturbation soudaine de la production ou du transport qui réduit l’offre disponible." },
  { term: "Clé privée", definition: "Code secret qui permet de signer des transactions et de contrôler des actifs numériques." },
  { term: "Concentration", definition: "Part du portefeuille exposée à un même risque, par exemple un secteur ou une devise." },
  { term: "Conflit d’intérêts", definition: "Situation où l’intérêt personnel de celui qui conseille diverge de l’intérêt de son audience." },
  { term: "Contango", definition: "Situation où les contrats à terme lointains sont plus chers que les contrats proches." },
  { term: "Contrepartie", definition: "Risque que le tiers détenant vos actifs fasse défaut." },
  { term: "Custody", definition: "Responsabilité de conserver et sécuriser les clés privées des actifs." },
  { term: "DCA", definition: "Dollar cost averaging : investissement régulier d’un montant fixe, quel que soit le cours." },
  { term: "Dette nette", definition: "Endettement total d’une entreprise diminué de sa trésorerie disponible." },
  { term: "Divergence", definition: "Écart entre le prix et un indicateur, par exemple un nouveau sommet du prix non confirmé par le RSI." },
  { term: "Double authentification", definition: "Deuxième preuve d’identité en plus du mot de passe, souvent un code à usage unique." },
  { term: "Drapeau", definition: "Courte consolidation après un mouvement fort, précédant souvent une reprise de tendance." },
  { term: "Délit d’initié", definition: "Utilisation abusive d’une information privilégiée pour réaliser une opération boursière." },
  { term: "Dépeg", definition: "Perte durable de la parité d’un stablecoin avec sa monnaie de référence." },
  { term: "EBITDA", definition: "Résultat avant intérêts, impôts, dépréciations et amortissements, utilisé pour comparer la rentabilité opérationnelle." },
  { term: "Espérance mathématique", definition: "Gain ou perte moyen attendu par opération, compte tenu de la probabilité de chaque issue." },
  { term: "Euphorie", definition: "Phase où l’optimisme général pousse à acheter sans regarder la valeur réelle." },
  { term: "Frais de courtage", definition: "Commission prélevée à chaque ordre exécuté, souvent proportionnelle au montant." },
  { term: "Frais de gestion", definition: "Frais annuels prélevés par un fonds ou un ETF sur l’encours." },
  { term: "Gain moyen", definition: "Montant moyen des opérations gagnantes sur une période." },
  { term: "Gel des retraits", definition: "Situation où une plateforme empêche ses clients de retirer leurs actifs." },
  { term: "Guidance", definition: "Prévisions que l’entreprise donne pour ses résultats futurs." },
  { term: "Hameçonnage", definition: "Fraude qui imite un service connu pour obtenir vos identifiants ou vos codes." },
  { term: "Horizon de placement", definition: "Durée pendant laquelle un capital reste investi." },
  { term: "Intérêts composés", definition: "Intérêts qui s’ajoutent au capital et produisent à leur tour des intérêts." },
  { term: "Levier financier", definition: "Recours à l’endettement pour financer l’activité, qui amplifie les résultats et les risques." },
  { term: "Lissage du prix", definition: "Effet du DCA qui achète plus de parts quand les prix sont bas et moins quand ils sont hauts." },
  { term: "Marché latéral", definition: "Marché sans tendance nette, où le prix évolue dans une fourchette." },
  { term: "Marge nette", definition: "Bénéfice net rapporté au chiffre d’affaires, exprimé en pourcentage." },
  { term: "Martingale", definition: "Stratégie qui double la mise après chaque perte, très risquée et non rentable sur le long terme." },
  { term: "Montant brut", definition: "Valeur de l’échange avant prise en compte des frais." },
  { term: "Moyenne géométrique", definition: "Moyenne adaptée aux rendements composés, toujours inférieure ou égale à la moyenne arithmétique." },
  { term: "Moyenne à la baisse", definition: "Achat supplémentaire d’un actif en baisse pour abaisser le prix moyen, souvent risqué s’il n’est pas planifié." },
  { term: "Niveau d’invalidation", definition: "Prix au-delà duquel le scénario d’une opération n’est plus valable : c’est le stop-loss." },
  { term: "Objectif mesuré", definition: "Cible estimée en projetant la hauteur du mouvement initial depuis le point de cassure." },
  { term: "Obligation", definition: "Titre de dette représentant un prêt à une entreprise ou à une collectivité." },
  { term: "PER", definition: "Cours de l’action divisé par le bénéfice par action." },
  { term: "Perte moyenne", definition: "Montant moyen des opérations perdantes sur une période." },
  { term: "Plan de trading", definition: "Règles écrites définissant les conditions d’entrée, de sortie et le risque accepté." },
  { term: "Plus-value latente", definition: "Gain non encore réalisé, tant que l’actif n’a pas été vendu." },
  { term: "Plus-value réalisée", definition: "Gain effectivement encaissé lors d’une vente." },
  { term: "Politique monétaire", definition: "Ensemble des décisions d’une banque centrale sur les taux et la liquidité." },
  { term: "Ponzi", definition: "Système frauduleux qui paie les anciens avec l’argent des nouveaux." },
  { term: "Prix moyen pondéré", definition: "Coût moyen par action obtenu en divisant le montant total investi par la quantité totale." },
  { term: "Pump and dump", definition: "Manipulation consistant à faire monter artificiellement un cours puis à revendre massivement." },
  { term: "Pyramide de Ponzi", definition: "Système frauduleux qui rémunère les anciens investisseurs avec les fonds des nouveaux." },
  { term: "Rachat d’actions", definition: "Opération par laquelle une entreprise rachète ses propres titres en Bourse." },
  { term: "Rendement composé", definition: "Rendement obtenu en multipliant les facteurs de croissance successifs." },
  { term: "Rendement net", definition: "Performance obtenue après déduction de tous les frais et taxes." },
  { term: "Rendement total", definition: "Gain combiné de la variation du cours et des dividendes reçus, rapporté au prix d’achat." },
  { term: "Renforcement", definition: "Achat supplémentaire du même actif pour augmenter la position." },
  { term: "Retest", definition: "Retour du prix tester le niveau cassé pour vérifier qu’il tient." },
  { term: "Retour à la moyenne", definition: "Stratégie qui parie sur un retour du prix vers sa moyenne après un écart." },
  { term: "Revue de performance", definition: "Analyse régulière de son journal et de ses statistiques pour améliorer ses décisions." },
  { term: "Revue hebdomadaire", definition: "Analyse régulière du journal, des statistiques et du respect des règles." },
  { term: "Risque de change", definition: "Risque lié à la variation du taux de change entre la devise d’un actif et celle du portefeuille." },
  { term: "Risque de contrepartie", definition: "Risque qu’un tiers détenteur de vos actifs ne puisse pas honorer ses obligations." },
  { term: "Risque de ruine", definition: "Probabilité de perdre la totalité ou une part critique du capital." },
  { term: "Risque systématique", definition: "Risque de marché qui touche l’ensemble des actifs et ne peut pas être éliminé par diversification." },
  { term: "Roll", definition: "Renouvellement d’un contrat à terme expirant par un contrat d’échéance plus lointaine." },
  { term: "Routine de trading", definition: "Ensemble des habitudes de préparation, d’exécution et de revue qui encadrent les opérations." },
  { term: "Règle mécanique", definition: "Condition d’entrée ou de sortie définie sans interprétation subjective." },
  { term: "Récupération", definition: "Hausse nécessaire pour revenir au sommet précédent après une baisse." },
  { term: "Régime de marché", definition: "Environnement de prix dominant : tendance haussière, baissière ou range." },
  { term: "Seuil de rentabilité", definition: "Variation minimale du cours nécessaire pour couvrir tous les frais et ne rien perdre." },
  { term: "Signal d’alerte", definition: "Indice anormal (rendement garanti, pression, opacité) qui doit faire renoncer à un investissement." },
  { term: "Sophisme du joueur", definition: "Croyance erronée qu’un événement aléatoire est plus probable après une série contraire." },
  { term: "Stablecoin", definition: "Actif numérique conçu pour maintenir une parité avec une monnaie, souvent le dollar." },
  { term: "Stocks", definition: "Quantités de matières premières disponibles dans les entrepôts et réservoirs." },
  { term: "Suivi de tendance", definition: "Stratégie qui suit la direction dominante du marché en coupant vite les pertes." },
  { term: "Surapprentissage", definition: "Ajustement excessif au passé qui dégrade la performance hors échantillon." },
  { term: "Série", definition: "Nombre de jours consécutifs avec au moins une leçon validée." },
  { term: "Série de pertes", definition: "Plusieurs opérations perdantes consécutives, statistiquement normales même avec une bonne stratégie." },
  { term: "TER", definition: "Total Expense Ratio : frais de gestion annuels d’un ETF, en pourcentage de l’encours." },
  { term: "Taux de change", definition: "Prix d’une devise exprimé dans une autre devise." },
  { term: "Taux directeur", definition: "Taux d’intérêt fixé par une banque centrale pour orienter le coût de l’argent." },
  { term: "Trade de vengeance", definition: "Opération prise pour se refaire après une perte, sans suivre de plan rationnel." },
  { term: "Trading algorithmique", definition: "Exécution automatique d’ordres selon des règles programmées." },
  { term: "Valorisation", definition: "Évaluation du prix d’une entreprise ou d’une action par rapport à ses bénéfices, ses actifs ou sa croissance." },
  { term: "Volatilité d’annonce", definition: "Forte variation de prix observée autour d’une publication économique." },
  { term: "Échantillon", definition: "Nombre d’opérations observées pour évaluer une stratégie." },
];

function toId(term: string): string {
  return normalizeText(term).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const GLOSSARY: GlossaryTerm[] = TERMS.map((entry) => ({ id: toId(entry.term), ...entry }));

const BY_ID = new Map(GLOSSARY.map((entry) => [entry.id, entry]));
const BY_NORMALIZED_TERM = new Map(GLOSSARY.map((entry) => [normalizeText(entry.term), entry]));

export function getGlossaryTermById(id: string): GlossaryTerm | undefined {
  return BY_ID.get(id);
}

export function getGlossaryTermByName(name: string): GlossaryTerm | undefined {
  return BY_NORMALIZED_TERM.get(normalizeText(name));
}

/** Détecte les termes du glossaire présents dans un texte (pour les puces « Définitions »). */
export function detectGlossaryTerms(text: string): string[] {
  const normalized = ` ${normalizeText(text)} `;
  const found: string[] = [];
  for (const entry of GLOSSARY) {
    const needle = normalizeText(entry.term);
    if (!needle) continue;
    if (normalized.includes(` ${needle} `) || normalized.includes(` ${needle}s `)) {
      found.push(entry.id);
    }
  }
  return found.slice(0, 8);
}

export function searchGlossary(query: string): GlossaryTerm[] {
  const q = normalizeText(query);
  if (!q) return GLOSSARY;
  return GLOSSARY.filter((entry) => normalizeText(entry.term).includes(q) || normalizeText(entry.definition).includes(q));
}
