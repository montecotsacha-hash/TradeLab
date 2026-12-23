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
}

export const ASSET_CATEGORIES: CategoryInfo[] = [
  {
    id: 'crypto',
    label: 'Cryptomonnaies',
    shortLabel: 'Crypto',
    description: 'Actifs numériques échangés 24 h/24, souvent très volatils.',
  },
  {
    id: 'stocks',
    label: 'Actions et ETF',
    shortLabel: 'Actions & ETF',
    description: 'Entreprises cotées et fonds négociés en bourse (ETF).',
  },
  {
    id: 'forex',
    label: 'Forex',
    shortLabel: 'Forex',
    description: 'Paires de devises échangées sur le marché des changes (Forex).',
  },
  {
    id: 'indices',
    label: 'Indices',
    shortLabel: 'Indices',
    description: 'Panorama de la performance de groupes d’actions.',
  },
  {
    id: 'commodities',
    label: 'Matières premières',
    shortLabel: 'Matières premières',
    description: 'Énergie et métaux précieux cotés sur les marchés mondiaux.',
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
