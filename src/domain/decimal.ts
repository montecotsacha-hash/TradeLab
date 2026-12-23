import Decimal from 'decimal.js';

// Arithmétique financière décimale : aucune opération monétaire ne passe par un flottant JS.
Decimal.set({
  precision: 40,
  rounding: Decimal.ROUND_HALF_UP,
  toExpNeg: -30,
  toExpPos: 40,
});

export { Decimal };

export const FEE_RATE = new Decimal('0.001'); // 0,10 % de frais simulés
export const FEE_RATE_PERCENT = '0,10 %';

export function D(value: Decimal.Value): Decimal {
  return new Decimal(value);
}

export function roundMoney(value: Decimal.Value): Decimal {
  return new Decimal(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export function roundTo(value: Decimal.Value, decimals: number): Decimal {
  return new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP);
}

/** Arrondit une quantité vers le bas pour ne jamais dépasser le montant disponible. */
export function floorQuantity(value: Decimal.Value, decimals: number): Decimal {
  return new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_DOWN);
}

export function moneyString(value: Decimal.Value): string {
  return roundMoney(value).toFixed(2);
}

/** Convertit une saisie française (« 1 234,56 ») en texte décimal sûr. */
export function normalizeDecimalInput(raw: string): string {
  return raw
    .trim()
    .replace(/\u00a0|\u202f|\s/g, '')
    .replace(/[−–—]/g, '-')
    .replace(',', '.')
    .replace(/^\+/, '');
}

/** Retourne null si la saisie n'est pas un nombre décimal fini. */
export function parseDecimalInput(raw: string): Decimal | null {
  const normalized = normalizeDecimalInput(raw);
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  try {
    const value = new Decimal(normalized);
    return value.isFinite() ? value : null;
  } catch {
    return null;
  }
}

/** Supprime les zéros inutiles sans notation scientifique. */
export function trimDecimal(value: Decimal): string {
  if (value.isZero()) return '0';
  const fixed = value.toFixed();
  if (!fixed.includes('.')) return fixed;
  return fixed.replace(/0+$/, '').replace(/\.$/, '');
}

export function normalizeQuantity(value: Decimal): string {
  return trimDecimal(value);
}

/** Nombre de décimales significatives (les zéros finaux sont ignorés). */
export function significantDecimals(value: Decimal): number {
  const trimmed = trimDecimal(value);
  const dot = trimmed.indexOf('.');
  return dot === -1 ? 0 : trimmed.length - dot - 1;
}

/** Quantité maximale achetable avec un solde donné, frais inclus, arrondie vers le bas. */
export function maxBuyQuantity(
  cash: Decimal.Value,
  price: Decimal.Value,
  conversionRate: Decimal.Value,
  quantityDecimals: number,
): Decimal {
  const budget = new Decimal(cash);
  const unitCost = new Decimal(price).mul(conversionRate).mul(new Decimal(1).plus(FEE_RATE));
  if (budget.lte(0) || unitCost.lte(0)) return new Decimal(0);
  return floorQuantity(budget.div(unitCost), quantityDecimals);
}
