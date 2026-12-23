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
