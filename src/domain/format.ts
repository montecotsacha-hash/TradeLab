const LOCALE = 'fr-FR';

type Numeric = string | number;

function toNumber(value: Numeric): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const normalized = value.replace(/\u00a0|\u202f|\s/g, '').replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrencyNumber(value: number, currency: string, decimals: number): string {
  try {
    return new Intl.NumberFormat(LOCALE, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  } catch {
    return `${value.toFixed(decimals)} ${currency}`;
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

export function formatMoney(value: Numeric, currency: string, options: { decimals?: number } = {}): string {
  const amount = toNumber(value);
  const decimals = options.decimals ?? 2;
  return formatCurrencyNumber(amount, currency, decimals);
}

export function formatPrice(value: Numeric, currency: string, precision: number): string {
  return formatMoney(value, currency, { decimals: precision });
}

export function formatSignedMoney(
  value: Numeric,
  currency: string,
  options: { decimals?: number; zeroSign?: boolean } = {},
): string {
  const amount = toNumber(value);
  const abs = formatMoney(Math.abs(amount), currency, { decimals: options.decimals });
  if (amount === 0) return options.zeroSign ? `+${abs}` : abs;
  return `${amount < 0 ? '−' : '+'}${abs}`;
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

export function formatFxRate(value: Numeric): string {
  const rate = toNumber(value);
  const abs = Math.abs(rate);
  const decimals = abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  try {
    return new Intl.NumberFormat(LOCALE, {
      minimumFractionDigits: 2,
      maximumFractionDigits: decimals,
    }).format(rate);
  } catch {
    return rate.toFixed(decimals);
  }
}

export function formatQuantity(value: Numeric, maxDecimals = 8): string {
  const quantity = toNumber(value);
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(quantity);
}

export function formatCompactMoney(value: Numeric, currency: string): string {
  const amount = toNumber(value);
  try {
    const compact = new Intl.NumberFormat(LOCALE, {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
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

export function pnlTone(value: Numeric): 'positive' | 'negative' | 'neutral' {
  const amount = toNumber(value);
  if (amount > 0) return 'positive';
  if (amount < 0) return 'negative';
  return 'neutral';
}
