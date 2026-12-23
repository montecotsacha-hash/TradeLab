import Decimal from 'decimal.js';

// Arithmétique décimale précise pour les calculs financiers.
Decimal.set({
  precision: 40,
  rounding: Decimal.ROUND_HALF_UP,
  toExpNeg: -30,
  toExpPos: 40,
});

export { Decimal };

export function D(value: Decimal.Value): Decimal {
  return new Decimal(value);
}

export function roundMoney(value: Decimal.Value): Decimal {
  return new Decimal(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export function roundTo(value: Decimal.Value, decimals: number): Decimal {
  return new Decimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP);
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
