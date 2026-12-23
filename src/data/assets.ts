import rawAssets from '../../shared/assets.json';
import type { Asset, AssetCategory } from '../types';

export const ASSETS = rawAssets as Asset[];
export const ASSET_MAP: Record<string, Asset> = Object.fromEntries(ASSETS.map((asset) => [asset.id, asset]));

export function getAsset(assetId: string): Asset | undefined {
  return ASSET_MAP[assetId];
}

export interface CategoryInfo {
  id: AssetCategory;
  label: string;
  shortLabel: string;
  description: string;
  simulationNote: string;
}

export const ASSET_CATEGORIES: CategoryInfo[] = [
  {
    id: 'crypto',
    label: 'Cryptomonnaies',
    shortLabel: 'Crypto',
    description: 'Actifs numériques échangés 24 h/24, souvent très volatils.',
    simulationNote: 'Simulation au comptant disponible (positions longues).',
  },
  {
    id: 'stocks',
    label: 'Actions et ETF',
    shortLabel: 'Actions & ETF',
    description: 'Entreprises cotées et fonds négociés en bourse (ETF).',
    simulationNote: 'Simulation au comptant disponible (positions longues).',
  },
  {
    id: 'forex',
    label: 'Forex',
    shortLabel: 'Forex',
    description: 'Paires de devises, utilisées aussi pour la conversion des portefeuilles.',
    simulationNote: 'Suivi uniquement : le Forex n’est pas simulé dans cette version.',
  },
  {
    id: 'indices',
    label: 'Indices',
    shortLabel: 'Indices',
    description: 'Panorama de la performance de groupes d’actions.',
    simulationNote: 'Suivi uniquement : les indices ne sont pas simulés dans cette version.',
  },
  {
    id: 'commodities',
    label: 'Matières premières',
    shortLabel: 'Matières premières',
    description: 'Énergie et métaux précieux cotés sur les marchés mondiaux.',
    simulationNote: 'Suivi uniquement : les matières premières ne sont pas simulées dans cette version.',
  },
];

export const CATEGORY_MAP: Record<AssetCategory, CategoryInfo> = Object.fromEntries(
  ASSET_CATEGORIES.map((category) => [category.id, category]),
) as Record<AssetCategory, CategoryInfo>;

export function categoryLabel(category: AssetCategory): string {
  return CATEGORY_MAP[category]?.label ?? category;
}

export const SUPPORTED_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'] as const;

export const CURRENCY_LABELS: Record<string, string> = {
  EUR: 'Euro (EUR)',
  USD: 'Dollar américain (USD)',
  GBP: 'Livre sterling (GBP)',
  CHF: 'Franc suisse (CHF)',
};

export interface FxPair {
  assetId: string;
  base: string;
  quote: string;
}

export const FX_PAIRS: FxPair[] = ASSETS.filter((asset) => asset.category === 'forex').map((asset) => {
  const [base, quote] = asset.symbol.split('/');
  return { assetId: asset.id, base, quote };
});

export const SIMULATABLE_ASSETS = ASSETS.filter((asset) => asset.simulatable);
export const DEMO_CORE_ASSET_IDS = ['btc', 'eth', 'aapl', 'msft', 'eur-usd', 'spx', 'xau-usd'];

/** Paires Forex nécessaires pour convertir les devises des actifs simulables. */
export const CORE_FX_ASSET_IDS = ['eur-usd', 'gbp-usd', 'usd-jpy', 'usd-chf', 'eur-gbp', 'aud-usd', 'usd-cad'];
