import { num, q } from '../builders';
import { fr, mulberry32, pct, pick, randInt, round, type DrillBody } from './utils';

/** Atelier : espérance mathématique d'une stratégie. */
export function expectancyDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const lossEx = randInt(rng, 60, 220);
  const winEx = round(lossEx * pick(rng, [1.6, 1.8, 2]), 0);
  const rateEx = pick(rng, [40, 45, 50]);
  const expEx = round((rateEx / 100) * winEx - ((100 - rateEx) / 100) * lossEx, 2);

  const lossQ = randInt(rng, 50, 240);
  const winQ = round(lossQ * pick(rng, [1.7, 1.9, 2.1]), 0);
  const rateQ = pick(rng, [35, 40, 45, 50, 55]);
  const expQ = round((rateQ / 100) * winQ - ((100 - rateQ) / 100) * lossQ, 2);
  return {
    intro:
      'Le taux de réussite ne dit pas tout : une stratégie qui gagne rarement mais beaucoup peut être plus rentable qu’une stratégie qui gagne souvent très peu. L’espérance mathématique résume cela en un seul chiffre.',
    sections: [
      {
        title: 'La formule de l’espérance',
        body: [
          `Espérance par trade = (taux de réussite × gain moyen) − (taux d’échec × perte moyenne). Avec ${pct(rateEx, 0)} de trades gagnants, un gain moyen de ${fr(winEx)} € et une perte moyenne de ${fr(lossEx)} €, l’espérance vaut ${pct(rateEx, 0)} × ${fr(winEx)} − ${pct(100 - rateEx, 0)} × ${fr(lossEx)} = ${fr(expEx)} € par trade.`,
          `Une espérance positive signifie qu’en répétant le même plan un grand nombre de fois, le résultat moyen est un gain. Une espérance négative signifie que la répétition mène statistiquement à une perte.`,
        ],
      },
      {
        title: 'De l’espérance au résultat réel',
        body: [
          'L’espérance est une moyenne de long terme : sur 10 trades, le hasard peut donner une série de pertes même avec une espérance positive. Il faut donc un nombre suffisant d’opérations et une taille de position qui permette de tenir ces séries.',
          'Les frais et le glissement d’exécution réduisent l’espérance réelle : il faut les intégrer dans le gain et la perte moyens, sinon la stratégie paraît plus belle qu’elle ne l’est.',
        ],
        bullets: ['Espérance = p × gain moyen − (1 − p) × perte moyenne.', 'Positive, elle ne garantit pas chaque trade.', 'Frais et glissement rognent l’espérance.'],
      },
    ],
    example: {
      title: `Exemple : ${pct(rateEx, 0)} de réussite, gain moyen ${fr(winEx)} €, perte moyenne ${fr(lossEx)} €`,
      body: [
        `Part des gains : ${pct(rateEx, 0)} × ${fr(winEx)} = ${fr(round((rateEx / 100) * winEx, 2))} €. Part des pertes : ${pct(100 - rateEx, 0)} × ${fr(lossEx)} = ${fr(round(((100 - rateEx) / 100) * lossEx, 2))} €.`,
        `Espérance par trade : ${fr(round((rateEx / 100) * winEx, 2))} − ${fr(round(((100 - rateEx) / 100) * lossEx, 2))} = ${fr(expEx)} €. Sur 100 trades, le résultat moyen théorique serait d’environ ${fr(round(expEx * 100, 2))} € avant frais.`,
      ],
      takeaway: 'Un faible taux de réussite peut être rentable si les gains moyens dépassent nettement les pertes moyennes.',
    },
    exercise: num(
      `Une stratégie réussit ${pct(rateQ, 0)} du temps, avec un gain moyen de ${fr(winQ)} € et une perte moyenne de ${fr(lossQ)} €. Quelle est l’espérance de gain par trade (arrondie au centime) ?`,
      '€',
      expQ,
      'Espérance = (taux de réussite × gain moyen) − (taux d’échec × perte moyenne).',
      `${pct(rateQ, 0)} × ${fr(winQ)} − ${pct(100 - rateQ, 0)} × ${fr(lossQ)} = ${fr(expQ)} €.`,
      0.08,
    ),
    quiz: [
      q(
        'L’espérance de gain par trade se calcule ainsi :',
        'taux de réussite × gain moyen − taux d’échec × perte moyenne',
        'taux de réussite × gain moyen uniquement',
        'gain moyen − perte moyenne',
        'On pondère chaque issue par sa probabilité, puis on additionne les gains et les pertes.',
        0,
      ),
      q(
        'Une stratégie qui ne réussit que 40 % du temps peut être rentable si…',
        'le gain moyen est suffisamment supérieur à la perte moyenne',
        'les frais sont nuls',
        'chaque position est plus grande',
        'Avec 40 % de réussite, un ratio gain/perte supérieur à 1,5 suffit à rendre l’espérance positive.',
        0,
      ),
    ],
    summary: [
      'Espérance = p × gain moyen − (1 − p) × perte moyenne.',
      'Une espérance positive reste une moyenne de long terme, pas une garantie par trade.',
      'Frais et glissement doivent être intégrés au calcul.',
    ],
    keyTerms: [
      { term: 'Espérance mathématique', definition: 'Gain ou perte moyen attendu par opération, compte tenu de la probabilité de chaque issue.' },
      { term: 'Taux de réussite', definition: 'Part des opérations gagnantes sur l’ensemble des opérations clôturées.' },
    ],
  };
}

/** Atelier : coût moyen d'un investissement programmé (DCA). */
export function dcaDrill(seed: number): DrillBody {
  const rng = mulberry32(seed);
  const monthlyEx = pick(rng, [100, 150, 200, 250, 300]);
  const p1Ex = randInt(rng, 9, 24) * 5;
  const p2Ex = p1Ex - pick(rng, [5, 10]);
  const p3Ex = p1Ex - pick(rng, [10, 15, 20]);
  const unitsEx = monthlyEx / p1Ex + monthlyEx / p2Ex + monthlyEx / p3Ex;
  const avgEx = round((monthlyEx * 3) / unitsEx, 2);

  const monthlyQ = monthlyEx === 300 ? 200 : monthlyEx + 50;
  const p1Q = randInt(rng, 10, 26) * 5;
  const p2Q = p1Q - pick(rng, [5, 10, 15]);
  const p3Q = p1Q - pick(rng, [15, 20, 25]);
  const unitsQ = monthlyQ / p1Q + monthlyQ / p2Q + monthlyQ / p3Q;
  const avgQ = round((monthlyQ * 3) / unitsQ, 2);
  return {
    intro:
      'L’investissement programmé (DCA, dollar cost averaging) consiste à investir un montant fixe à intervalles réguliers, quelle que soit l’humeur du marché. On achète donc plus de parts quand les prix sont bas et moins quand ils sont hauts.',
    sections: [
      {
        title: 'Calculer le prix moyen avec le DCA',
        body: [
          `Chaque mois, le même montant achète un nombre de parts différent : montant ÷ prix du mois. Sur trois mois, le prix moyen n’est pas la moyenne simple des trois cours, mais le montant total investi divisé par le nombre total de parts achetées.`,
          `Exemple chiffré : ${fr(monthlyEx)} € par mois à ${fr(p1Ex)} €, ${fr(p2Ex)} € puis ${fr(p3Ex)} € donnent ${fr(round(monthlyEx / p1Ex, 4))}, ${fr(round(monthlyEx / p2Ex, 4))} et ${fr(round(monthlyEx / p3Ex, 4))} parts, soit un prix moyen de ${fr(avgEx)} €.`,
        ],
      },
      {
        title: 'Ce que le DCA apporte — et ce qu’il n’apporte pas',
        body: [
          'Le DCA réduit le risque de regretter un mauvais moment d’entrée et lisse le prix moyen dans le temps. Il enlève aussi une part d’émotion dans la décision d’investir.',
          'Il ne garantit pas un gain : si le marché baisse durablement, les versements accumulent des pertes. Il ne remplace ni la diversification ni un horizon d’investissement adapté.',
        ],
        bullets: ['Montant fixe à chaque période.', 'Prix moyen = montant total ÷ nombre total de parts.', 'Le DCA lisse le prix mais ne supprime pas le risque de marché.'],
      },
    ],
    example: {
      title: `Exemple : ${fr(monthlyEx)} € par mois pendant 3 mois`,
      body: [
        `Mois 1 à ${fr(p1Ex)} € : ${fr(round(monthlyEx / p1Ex, 4))} part(s). Mois 2 à ${fr(p2Ex)} € : ${fr(round(monthlyEx / p2Ex, 4))} part(s). Mois 3 à ${fr(p3Ex)} € : ${fr(round(monthlyEx / p3Ex, 4))} part(s).`,
        `Total investi : ${fr(monthlyEx * 3)} € pour ${fr(round(unitsEx, 4))} parts. Prix moyen : ${fr(monthlyEx * 3)} ÷ ${fr(round(unitsEx, 4))} = ${fr(avgEx)} €, sous la moyenne simple des trois cours (${fr((p1Ex + p2Ex + p3Ex) / 3, 2)} €).`,
      ],
      takeaway: 'Le DCA fait acheter davantage de parts quand les prix baissent, ce qui abaisse le prix moyen.',
    },
    exercise: num(
      `Vous investissez ${fr(monthlyQ)} € par mois pendant 3 mois, aux cours de ${fr(p1Q)} €, ${fr(p2Q)} € puis ${fr(p3Q)} €. Quel est votre prix moyen par part (arrondi au centime) ?`,
      '€',
      avgQ,
      'Achetez à chaque mois montant ÷ prix, additionnez les parts, puis divisez le montant total par le nombre total de parts.',
      `Parts : ${fr(round(monthlyQ / p1Q, 4))} + ${fr(round(monthlyQ / p2Q, 4))} + ${fr(round(monthlyQ / p3Q, 4))} = ${fr(round(unitsQ, 4))}. Prix moyen = ${fr(monthlyQ * 3)} ÷ ${fr(round(unitsQ, 4))} = ${fr(avgQ)} €.`,
      0.03,
    ),
    quiz: [
      q(
        'L’investissement programmé (DCA) consiste à…',
        'investir un montant fixe à intervalles réguliers',
        'tout investir au meilleur moment possible',
        'vendre dès que le cours baisse',
        'Le DCA automatise l’entrée avec des versements réguliers, sans chercher à deviner le point bas.',
        0,
      ),
      q(
        'Avec le DCA, le prix moyen d’achat est…',
        'pondéré par les quantités achetées à chaque versement',
        'la moyenne simple des cours de la période',
        'toujours égal au prix le plus bas',
        'On divise le montant total investi par le nombre total de parts achetées : les prix bas pèsent davantage.',
        0,
      ),
    ],
    summary: [
      'Le DCA investit un montant fixe à intervalles réguliers.',
      'Prix moyen DCA = montant total ÷ nombre total de parts.',
      'Le DCA lisse le prix mais ne supprime pas le risque de marché.',
    ],
    keyTerms: [
      { term: 'DCA', definition: 'Dollar cost averaging : investissement régulier d’un montant fixe, quel que soit le cours.' },
      { term: 'Lissage du prix', definition: 'Effet du DCA qui achète plus de parts quand les prix sont bas et moins quand ils sont hauts.' },
    ],
  };
}

export const STRATEGIE_DRILLS = {
  expectancy: expectancyDrill,
  dca: dcaDrill,
} as const;
