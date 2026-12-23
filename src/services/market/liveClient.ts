import type { ChartRange, HistoryResult, MarketQuote } from '../../types';

const API_BASE = (import.meta.env.VITE_MARKET_API_URL || '/api/market').replace(/\/+$/, '');

export interface MarketHealth {
  ok: boolean;
  configured: boolean;
  status: string;
  mode?: 'realtime' | 'delayed';
  message?: string;
  provider?: string;
}

export interface LiveQuotesResult {
  quotes: Record<string, MarketQuote>;
  errors: Record<string, string>;
  fetchedAt: string | null;
  networkError: string | null;
}

export type LiveHistoryResult =
  | { ok: true; history: HistoryResult }
  | { ok: false; error: string };

async function fetchJson(url: string, timeoutMs: number): Promise<{ response: Response; data: unknown }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });
    const text = await response.text();
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
    return { response, data };
  } finally {
    window.clearTimeout(timer);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Vérifie si un proxy de marché configuré répond.
 * Toute erreur (réseau, HTML, réponse incomplète) est traitée comme « non disponible »
 * afin que le mode automatique retombe proprement sur la démonstration.
 */
export async function checkMarketHealth(): Promise<
  { ok: true; health: MarketHealth } | { ok: false; reason: string }
> {
  try {
    const { response, data } = await fetchJson(`${API_BASE}/health`, 3500);
    if (!response.ok || !isRecord(data)) {
      return { ok: false, reason: 'Aucun serveur de cotations configuré n’a répondu.' };
    }
    if (data.ok !== true) {
      return { ok: false, reason: typeof data.message === 'string' ? data.message : 'Serveur de cotations indisponible.' };
    }
    if (data.configured !== true || data.status !== 'ready') {
      return {
        ok: false,
        reason: typeof data.message === 'string' ? data.message : 'Aucune clé fournisseur configurée côté serveur.',
      };
    }
    return {
      ok: true,
      health: {
        ok: true,
        configured: true,
        status: String(data.status),
        mode: data.mode === 'realtime' ? 'realtime' : 'delayed',
        message: typeof data.message === 'string' ? data.message : undefined,
        provider: typeof data.provider === 'string' ? data.provider : 'twelvedata',
      },
    };
  } catch {
    return { ok: false, reason: 'Aucun serveur de cotations configuré n’a répondu.' };
  }
}

function isValidQuote(value: unknown, assetId: string): value is MarketQuote {
  if (!isRecord(value)) return false;
  return (
    value.assetId === assetId &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price > 0 &&
    typeof value.currency === 'string' &&
    typeof value.symbol === 'string' &&
    typeof value.source === 'string' &&
    typeof value.collectedAt === 'string' &&
    typeof value.quoteTime === 'string' &&
    (value.mode === 'realtime' || value.mode === 'delayed') &&
    value.isDemo === false
  );
}

function parseProviderError(data: unknown, fallback: string): string {
  if (isRecord(data) && typeof data.message === 'string' && data.message.trim() !== '') return data.message;
  return fallback;
}

const LIVE_BATCH_SIZE = 8;

/** Récupère des cotations par lots de 8 pour respecter les quotas des offres gratuites. */
export async function fetchLiveQuotes(assetIds: string[]): Promise<LiveQuotesResult> {
  const uniqueIds = [...new Set(assetIds)].filter(Boolean);
  const quotes: Record<string, MarketQuote> = {};
  const errors: Record<string, string> = {};
  let fetchedAt: string | null = null;
  let networkError: string | null = null;

  if (uniqueIds.length === 0) {
    return { quotes, errors, fetchedAt, networkError };
  }

  for (let i = 0; i < uniqueIds.length; i += LIVE_BATCH_SIZE) {
    const batch = uniqueIds.slice(i, i + LIVE_BATCH_SIZE);
    try {
      const { response, data } = await fetchJson(
        `${API_BASE}/quotes?ids=${encodeURIComponent(batch.join(','))}`,
        12000,
      );
      if (!isRecord(data)) {
        networkError = 'Réponse invalide du serveur de cotations.';
        for (const id of batch) errors[id] = networkError;
        break;
      }
      if (!response.ok) {
        const message = parseProviderError(data, `Le serveur de cotations a répondu avec le code ${response.status}.`);
        for (const id of batch) errors[id] = message;
        continue;
      }
      const returnedQuotes = isRecord(data.quotes) ? data.quotes : {};
      const returnedErrors = isRecord(data.errors) ? data.errors : {};
      for (const id of batch) {
        const quote = returnedQuotes[id];
        if (isValidQuote(quote, id)) {
          quotes[id] = quote;
        } else {
          const rawError = returnedErrors[id];
          errors[id] = isRecord(rawError) && typeof rawError.message === 'string'
            ? rawError.message
            : parseProviderError(rawError, 'Cotation indisponible chez le fournisseur.');
        }
      }
      if (typeof data.fetchedAt === 'string') fetchedAt = data.fetchedAt;
      if (typeof data.providerError === 'object' && data.providerError !== null) {
        networkError = parseProviderError(data.providerError, 'Le fournisseur de cotations est indisponible.');
      }
    } catch {
      networkError =
        'Impossible de joindre le serveur de cotations. Les dernières cotations connues restent affichées avec leur horodatage.';
      for (const id of batch) errors[id] = networkError;
      break;
    }
  }

  return { quotes, errors, fetchedAt, networkError };
}

export async function fetchLiveHistory(assetId: string, range: ChartRange): Promise<LiveHistoryResult> {
  try {
    const { response, data } = await fetchJson(
      `${API_BASE}/history?id=${encodeURIComponent(assetId)}&range=${encodeURIComponent(range)}`,
      12000,
    );
    if (!response.ok || !isRecord(data) || !isRecord(data.history)) {
      return {
        ok: false,
        error: parseProviderError(data, 'Historique indisponible chez le fournisseur pour cet actif.'),
      };
    }
    const raw = data.history;
    const points = Array.isArray(raw.points)
      ? raw.points
          .filter(
            (point): point is { time: number; close: number } =>
              isRecord(point) &&
              typeof point.time === 'number' &&
              Number.isFinite(point.time) &&
              typeof point.close === 'number' &&
              Number.isFinite(point.close) &&
              point.close > 0,
          )
          .map((point) => ({ time: point.time, close: point.close }))
      : [];
    if (points.length === 0) {
      return { ok: false, error: 'Aucune donnée historique disponible pour cet intervalle.' };
    }
    return {
      ok: true,
      history: {
        assetId,
        range,
        points,
        source: typeof raw.source === 'string' ? raw.source : 'Twelve Data',
        isDemo: false,
        mode: raw.mode === 'realtime' ? 'realtime' : 'delayed',
        currency: typeof raw.currency === 'string' ? raw.currency : 'USD',
        collectedAt: typeof raw.collectedAt === 'string' ? raw.collectedAt : new Date().toISOString(),
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Impossible de joindre le serveur de cotations pour charger l’historique.',
    };
  }
}
