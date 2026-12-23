import { Decimal, D } from './decimal';

const LOCALE = 'fr-FR';

function toDecimal(value: string | number | Decimal): Decimal {
  if (value instanceof Decimal) return value;
  if (typeof value === 'number') return new Decimal(Number.isFinite(value) ? value : 0);
  try {
    const parsed = new Decimal(value);
    return parsed.isFinite() ? parsed : new Decimal(0);
  } catch {
    return new Decimal(0);
  }
}

export function currencySymbol(currency: string): string {
  try {
    const parts = new Intl.NumberFormat(LOCALE, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    return parts.find((part) => part.type === 'currency')?.value ?? currency;
  } catch {
    return currency;
  }
}

export function formatMoney(
  value: string | number | Decimal,
  currency: string,
  options: { decimals?: number } = {},
): string {
  const amount = toDecimal(value);
  const decimals = options.decimals ?? 2;
  try {
    return new Intl.NumberFormat(LOCALE, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number(amount.toFixed(Math.max(decimals, 2))));
  } catch {
    return `${amount.toFixed(decimals)} ${currency}`;
  }
}

export function formatPrice(value: string | number | Decimal, currency: string, precision: number): string {
  return formatMoney(value, currency, { decimals: precision });
}

export function formatSignedMoney(
  value: string | number | Decimal,
  currency: string,
  options: { decimals?: number; zeroSign?: boolean } = {},
): string {
  const amount = toDecimal(value);
  const abs = formatMoney(amount.abs(), currency, { decimals: options.decimals });
  if (amount.isZero()) return options.zeroSign ? `+${abs}` : abs;
  return `${amount.isNegative() ? '−' : '+'}${abs}`;
}

export function formatPercent(
  value: number | null | undefined,
  options: { signed?: boolean; decimals?: number } = {},
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const decimals = options.decimals ?? 2;
  const formatted = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(value));
  if (options.signed) {
    if (value === 0) return `${formatted} %`;
    return `${value < 0 ? '−' : '+'}${formatted} %`;
  }
  return `${value < 0 ? '−' : ''}${formatted} %`;
}

export function formatFxRate(value: string | number | Decimal): string {
  const rate = toDecimal(value);
  const abs = Number(rate.abs());
  const decimals = abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  try {
    return new Intl.NumberFormat(LOCALE, {
      minimumFractionDigits: 2,
      maximumFractionDigits: decimals,
    }).format(Number(rate.toFixed(decimals)));
  } catch {
    return rate.toFixed(decimals);
  }
}

export function formatQuantity(value: string | number | Decimal, maxDecimals = 8): string {
  const quantity = toDecimal(value);
  const decimals = Math.min(maxDecimals, Math.max(0, quantity.decimalPlaces() ?? 0));
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(Number(quantity.toFixed(decimals)));
}

export function formatCompactMoney(value: string | number | Decimal, currency: string): string {
  const amount = toDecimal(value);
  try {
    const compact = new Intl.NumberFormat(LOCALE, {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(Number(amount));
    return `${compact} ${currencySymbol(currency)}`;
  } catch {
    return `${amount.toFixed(0)} ${currency}`;
  }
}

export function capitalize(text: string): string {
  if (!text) return text;
  return text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);
}

function toDate(value: string | number | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateLong(value: string | number | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return capitalize(new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date));
}

export function formatDateShort(value: string | number | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: 'short' }).format(date);
}

export function formatDateMedium(value: string | number | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function formatTime(value: string | number | Date, withSeconds = false): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
  }).format(date);
}

export function formatDateTime(value: string | number | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatInputDateTime(value: string | number | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(value: string | number | Date, now = Date.now()): string {
  const date = toDate(value);
  if (!date) return '—';
  const diff = now - date.getTime();
  if (diff < 45_000) return "à l'instant";
  if (diff < 3_600_000) return `il y a ${Math.max(1, Math.round(diff / 60_000))} min`;
  if (diff < 86_400_000) return `il y a ${Math.max(1, Math.round(diff / 3_600_000))} h`;
  if (diff < 172_800_000) return 'hier';
  if (diff < 7 * 86_400_000) return `il y a ${Math.floor(diff / 86_400_000)} j`;
  return formatDateMedium(date);
}

export function formatDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return '—';
  if (ms < 60_000) return '< 1 min';
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  if (hours < 24) return restMinutes > 0 ? `${hours} h ${restMinutes} min` : `${hours} h`;
  const days = Math.floor(hours / 24);
  const restHours = hours % 24;
  return restHours > 0 ? `${days} j ${restHours} h` : `${days} j`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

export function formatNumberFr(value: number, decimals = 2): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function pnlTone(value: string | number | Decimal): 'positive' | 'negative' | 'neutral' {
  const amount = D(toDecimal(value));
  if (amount.gt(0)) return 'positive';
  if (amount.lt(0)) return 'negative';
  return 'neutral';
}
