import type { MarketQuote, QuoteFreshness, QuoteMode, QuoteStatus } from '../types';

/** Durée au-delà de laquelle une cotation ne peut plus servir à une opération simulée. */
export const QUOTE_MAX_AGE_MS: Record<QuoteMode, number> = {
  realtime: 5 * 60 * 1000,
  delayed: 30 * 60 * 1000,
  simulated: 10 * 60 * 1000,
};

export interface QuoteFreshnessInput {
  isDemo: boolean;
  mode: QuoteMode;
  collectedAt: string;
  quoteTime: string;
  /** 'collected' : la fraîcheur se mesure à l'heure de collecte (marché fermé ou cotation quotidienne). */
  freshnessBasis?: 'quote' | 'collected';
}

function unavailableStatus(detail = 'Aucune cotation disponible pour cet actif.'): QuoteStatus {
  return {
    kind: 'unavailable',
    label: 'Indisponible',
    detail,
    usable: false,
    executable: false,
    ageMs: null,
  };
}

export function quoteAgeMs(meta: QuoteFreshnessInput, now: number): number {
  const collected = Date.parse(meta.collectedAt);
  if (meta.freshnessBasis === 'collected') {
    if (!Number.isFinite(collected)) return Number.POSITIVE_INFINITY;
    return Math.max(0, now - collected);
  }
  const primary = Date.parse(meta.quoteTime || meta.collectedAt);
  const reference = Number.isFinite(primary) ? primary : collected;
  if (!Number.isFinite(reference)) return Number.POSITIVE_INFINITY;
  return Math.max(0, now - reference);
}

export function getQuoteStatusFromMeta(
  meta: QuoteFreshnessInput | null | undefined,
  now: number,
): QuoteStatus {
  if (!meta) return unavailableStatus();

  const simulated = meta.isDemo || meta.mode === 'simulated';
  const effectiveMode: QuoteMode = simulated ? 'simulated' : meta.mode;
  const age = quoteAgeMs(meta, now);
  const limit = QUOTE_MAX_AGE_MS[effectiveMode];

  if (age > limit) {
    return {
      kind: 'stale',
      label: simulated ? 'DONNÉES SIMULÉES · périmées' : 'Périmé',
      detail: simulated
        ? 'La cotation simulée est trop ancienne : actualisez les cours.'
        : "Cette cotation est trop ancienne pour servir à une opération. Actualisez les cours ou passez en mode démonstration.",
      usable: true,
      executable: false,
      ageMs: age,
    };
  }

  if (simulated) {
    return {
      kind: 'simulated',
      label: 'DONNÉES SIMULÉES',
      detail: 'Cotation générée par le moteur de démonstration TradeLab.',
      usable: true,
      executable: true,
      ageMs: age,
    };
  }

  if (meta.mode === 'realtime') {
    return {
      kind: 'realtime',
      label: 'Temps réel',
      detail: 'Cotation fournie en temps réel par la source configurée.',
      usable: true,
      executable: true,
      ageMs: age,
    };
  }

  return {
    kind: 'delayed',
    label: 'Différé',
    detail: 'Cotation différée par le fournisseur. Le délai dépend de l’offre et du marché.',
    usable: true,
    executable: true,
    ageMs: age,
  };
}

export function getQuoteStatus(quote: MarketQuote | null | undefined, now: number): QuoteStatus {
  if (!quote) return unavailableStatus();
  const status = getQuoteStatusFromMeta(quote, now);
  if (!Number.isFinite(quote.price) || quote.price <= 0) {
    return unavailableStatus('La cotation reçue est invalide.');
  }
  return status;
}

export function freshnessFromStatus(status: QuoteStatus): QuoteFreshness {
  switch (status.kind) {
    case 'realtime':
    case 'simulated':
      return 'fresh';
    case 'delayed':
      return 'delayed';
    case 'stale':
      return 'stale';
    default:
      return 'unavailable';
  }
}
