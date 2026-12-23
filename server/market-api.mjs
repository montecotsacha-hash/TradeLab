// Proxy de marché côté serveur pour TradeLab.
// La clé API (TWELVE_DATA_API_KEY) reste ici et n'est jamais envoyée au navigateur.
// Sans clé, l'application bascule en mode démonstration (données simulées).

import { readFileSync } from 'node:fs';

const assets = JSON.parse(readFileSync(new URL('../shared/assets.json', import.meta.url), 'utf8'));
const ASSET_MAP = new Map(assets.map((asset) => [asset.id, asset]));

const QUOTE_CACHE_TTL_MS = 45_000;
const ERROR_CACHE_TTL_MS = 12_000;
const HISTORY_CACHE_TTL_MS = 5 * 60_000;

const RANGE_CONFIG = {
  '1D': { interval: '15min', outputsize: 96 },
  '1W': { interval: '1h', outputsize: 168 },
  '1M': { interval: '1day', outputsize: 30 },
  '1Y': { interval: '1day', outputsize: 365 },
  '5Y': { interval: '1week', outputsize: 260 },
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

function mapHttpError(status, context = 'quote') {
  if (status === 429) {
    return {
      code: 'quota_exceeded',
      message: 'Quota du fournisseur atteint. Réessayez dans une minute ou utilisez le mode démonstration.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      code: 'invalid_key',
      message: 'Le fournisseur a refusé la clé API. Vérifiez TWELVE_DATA_API_KEY côté serveur.',
    };
  }
  if (status === 404 || status === 400) {
    return {
      code: 'not_covered',
      message:
        context === 'history'
          ? 'Historique indisponible chez le fournisseur pour cet instrument ou cet intervalle.'
          : 'Instrument non couvert par le fournisseur ou requête invalide.',
    };
  }
  if (status >= 500) {
    return { code: 'provider_unavailable', message: 'Le fournisseur de cotations est temporairement indisponible.' };
  }
  return { code: 'provider_error', message: 'Le fournisseur n’a pas pu fournir la donnée demandée.' };
}

function mapProviderMessage(providerError) {
  const code = Number(providerError?.code);
  const message = String(providerError?.message ?? '').toLowerCase();
  if (code === 429 || message.includes('credits') || message.includes('limit') || message.includes('quota')) {
    return mapHttpError(429);
  }
  if (code === 401 || code === 403 || message.includes('apikey') || message.includes('api key')) {
    return mapHttpError(401);
  }
  if (code === 404 || code === 400 || message.includes('not found') || message.includes('symbol')) {
    return mapHttpError(404);
  }
  return mapHttpError(Number.isFinite(code) && code >= 500 ? 503 : 400);
}

function toNumber(value) {
  if (value === null || value === undefined) return null;
  const parsed = Number(String(value).replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

function parseQuoteTimestamp(data, fallbackMs) {
  const timestamp = toNumber(data?.timestamp);
  if (timestamp && timestamp > 0) {
    // Certains fournisseurs renvoient des millisecondes, d'autres des secondes.
    const ms = timestamp > 10_000_000_000 ? timestamp : timestamp * 1000;
    const date = new Date(ms);
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  if (typeof data?.datetime === 'string' && data.datetime.trim() !== '') {
    const raw = data.datetime.trim();
    const candidate = raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`;
    const parsed = Date.parse(candidate);
    if (Number.isFinite(parsed)) return new Date(parsed).toISOString();
  }
  return new Date(fallbackMs).toISOString();
}

function normalizeQuote(asset, data, nowMs, realtime) {
  const price = toNumber(data?.close);
  if (price === null || price <= 0) return null;

  const previousClose = toNumber(data?.previous_close);
  const open = toNumber(data?.open);
  const change = toNumber(data?.change);
  const percent = toNumber(data?.percent_change);
  const computedChange = change ?? (previousClose && previousClose > 0 ? price - previousClose : null);
  const computedPercent =
    percent ?? (previousClose && previousClose > 0 ? ((price - previousClose) / previousClose) * 100 : null);
  const quoteTime = parseQuoteTimestamp(data, nowMs);

  const sparkStart = open && open > 0 ? open : previousClose && previousClose > 0 ? previousClose : null;

  return {
    assetId: asset.id,
    price,
    currency: asset.currency,
    symbol: asset.symbol,
    source: 'Twelve Data',
    collectedAt: new Date(nowMs).toISOString(),
    quoteTime,
    mode: realtime ? 'realtime' : 'delayed',
    isDemo: false,
    change: computedChange,
    changePercent: computedPercent,
    previousClose,
    open,
    dayHigh: toNumber(data?.high),
    dayLow: toNumber(data?.low),
    sparkline: sparkStart ? [sparkStart, price] : undefined,
  };
}

/**
 * Crée le gestionnaire HTTP du proxy de marché.
 * @param {Record<string, string | undefined>} env
 */
export function createMarketApiHandler(env = process.env) {
  const apiKey = String(env.TWELVE_DATA_API_KEY ?? '').trim();
  const realtime = String(env.TWELVE_DATA_REALTIME ?? '').toLowerCase() === 'true';
  const baseUrl = String(env.TWELVE_DATA_BASE_URL ?? 'https://api.twelvedata.com').replace(/\/+$/, '');
  const mode = realtime ? 'realtime' : 'delayed';

  /** @type {Map<string, { expiresAt: number, quote?: unknown, error?: { code: string, message: string } }>} */
  const quoteCache = new Map();
  /** @type {Map<string, { expiresAt: number, history?: unknown, error?: { code: string, message: string } }>} */
  const historyCache = new Map();

  async function fetchProvider(path, params) {
    const url = new URL(`${baseUrl}${path}`);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, String(value));
    }
    url.searchParams.set('apikey', apiKey);
    let response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(9000) });
    } catch {
      return { ok: false, status: 0, data: null };
    }
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    return { ok: response.ok, status: response.status, data };
  }

  async function handleQuotes(url, res) {
    if (!apiKey) {
      sendJson(res, 503, {
        error: 'not_configured',
        message: 'Aucun fournisseur de marché configuré côté serveur (TWELVE_DATA_API_KEY manquant).',
      });
      return;
    }
    const ids = [
      ...new Set(
        String(url.searchParams.get('ids') ?? '')
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    ].slice(0, 40);
    if (ids.length === 0) {
      sendJson(res, 400, { error: 'bad_request', message: 'Paramètre « ids » manquant.' });
      return;
    }

    const nowMs = Date.now();
    const quotes = {};
    const errors = {};
    const pending = [];

    for (const id of ids) {
      const asset = ASSET_MAP.get(id);
      if (!asset || !asset.providerSymbol) {
        errors[id] = { code: 'unknown_asset', message: 'Actif inconnu dans le catalogue.' };
        continue;
      }
      const cached = quoteCache.get(id);
      if (cached && cached.expiresAt > nowMs) {
        if (cached.quote) quotes[id] = cached.quote;
        else if (cached.error) errors[id] = cached.error;
        continue;
      }
      pending.push(asset);
    }

    let providerError = null;
    if (pending.length > 0) {
      const symbols = pending.map((asset) => asset.providerSymbol);
      const result = await fetchProvider('/quote', { symbol: symbols.join(',') });
      if (!result.ok || !result.data) {
        providerError =
          result.status === 0
            ? { code: 'network_error', message: 'Le fournisseur de cotations ne répond pas. Réessayez plus tard ou utilisez le mode démonstration.' }
            : mapHttpError(result.status, 'quote');
        for (const asset of pending) {
          errors[asset.id] = providerError;
          quoteCache.set(asset.id, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: providerError });
        }
      } else {
        const data = result.data;
        const globalError = data.status === 'error' || (data.code && !data.close && !data.symbol);
        if (globalError) {
          providerError = mapProviderMessage(data);
          for (const asset of pending) {
            errors[asset.id] = providerError;
            quoteCache.set(asset.id, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: providerError });
          }
        } else {
          const single = pending.length === 1;
          for (const asset of pending) {
            const symbol = asset.providerSymbol;
            let entry;
            if (single) {
              entry = data;
            } else {
              entry = data[symbol] ?? data[asset.id];
            }
            if (!entry || entry.status === 'error' || entry.code) {
              const mapped = entry ? mapProviderMessage(entry) : mapHttpError(404);
              errors[asset.id] = mapped;
              quoteCache.set(asset.id, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
              continue;
            }
            const quote = normalizeQuote(asset, entry, nowMs, realtime);
            if (!quote) {
              const mapped = { code: 'invalid_data', message: 'Cotation invalide reçue du fournisseur.' };
              errors[asset.id] = mapped;
              quoteCache.set(asset.id, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
              continue;
            }
            quotes[asset.id] = quote;
            quoteCache.set(asset.id, { expiresAt: nowMs + QUOTE_CACHE_TTL_MS, quote });
          }
        }
      }
    }

    sendJson(res, 200, {
      quotes,
      errors,
      fetchedAt: new Date(nowMs).toISOString(),
      source: 'Twelve Data',
      mode,
      providerError,
    });
  }

  async function handleHistory(url, res) {
    if (!apiKey) {
      sendJson(res, 503, {
        error: 'not_configured',
        message: 'Aucun fournisseur de marché configuré côté serveur (TWELVE_DATA_API_KEY manquant).',
      });
      return;
    }
    const id = String(url.searchParams.get('id') ?? '').trim();
    const range = String(url.searchParams.get('range') ?? '').trim();
    const asset = ASSET_MAP.get(id);
    if (!asset) {
      sendJson(res, 404, { error: 'unknown_asset', message: 'Actif inconnu dans le catalogue.' });
      return;
    }
    const config = RANGE_CONFIG[range];
    if (!config) {
      sendJson(res, 400, { error: 'bad_range', message: 'Intervalle de graphique non pris en charge.' });
      return;
    }

    const nowMs = Date.now();
    const cacheKey = `${id}:${range}`;
    const cached = historyCache.get(cacheKey);
    if (cached && cached.expiresAt > nowMs) {
      if (cached.history) {
        sendJson(res, 200, { history: cached.history });
      } else {
        sendJson(res, 502, { error: cached.error?.code ?? 'provider_error', message: cached.error?.message ?? 'Erreur fournisseur.' });
      }
      return;
    }

    const result = await fetchProvider('/time_series', {
      symbol: asset.providerSymbol,
      interval: config.interval,
      outputsize: config.outputsize,
      order: 'ASC',
      timezone: 'UTC',
    });

    if (!result.ok || !result.data || result.data.status === 'error' || result.data.code) {
      const mapped =
        result.status === 0
          ? { code: 'network_error', message: 'Le fournisseur de cotations ne répond pas. Réessayez plus tard ou utilisez le mode démonstration.' }
          : result.data && (result.data.status === 'error' || result.data.code)
            ? mapProviderMessage(result.data)
            : mapHttpError(result.status, 'history');
      historyCache.set(cacheKey, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
      sendJson(res, 502, { error: mapped.code, message: mapped.message });
      return;
    }

    const values = Array.isArray(result.data.values) ? result.data.values : [];
    const points = values
      .map((item) => {
        const close = toNumber(item?.close);
        const raw = String(item?.datetime ?? '');
        const iso = raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`;
        const time = Date.parse(iso);
        if (close === null || close <= 0 || !Number.isFinite(time)) return null;
        return { time, close };
      })
      .filter(Boolean)
      .sort((a, b) => a.time - b.time);

    if (points.length === 0) {
      const mapped = { code: 'empty_history', message: 'Aucune donnée historique disponible chez le fournisseur pour cet intervalle.' };
      historyCache.set(cacheKey, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
      sendJson(res, 502, { error: mapped.code, message: mapped.message });
      return;
    }

    const history = {
      assetId: asset.id,
      range,
      points,
      source: 'Twelve Data',
      isDemo: false,
      mode,
      currency: asset.currency,
      collectedAt: new Date(nowMs).toISOString(),
    };
    historyCache.set(cacheKey, { expiresAt: nowMs + HISTORY_CACHE_TTL_MS, history });
    sendJson(res, 200, { history });
  }

  return async function marketApiHandler(req, res) {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { error: 'method_not_allowed', message: 'Méthode non autorisée.' });
        return;
      }
      const url = new URL(req.url ?? '/', 'http://localhost');
      const pathname = url.pathname.replace(/\/+$/, '') || '/';

      if (pathname === '/health') {
        sendJson(res, 200, {
          ok: true,
          provider: 'twelvedata',
          configured: Boolean(apiKey),
          status: apiKey ? 'ready' : 'unconfigured',
          mode,
          realtime,
          cacheTtlSeconds: QUOTE_CACHE_TTL_MS / 1000,
          message: apiKey
            ? `Proxy Twelve Data prêt (cotations présentées comme « ${realtime ? 'temps réel' : 'différé'} »).`
            : 'Aucune clé fournisseur côté serveur : le mode démonstration est utilisé.',
        });
        return;
      }
      if (pathname === '/quotes') {
        await handleQuotes(url, res);
        return;
      }
      if (pathname === '/history') {
        await handleHistory(url, res);
        return;
      }
      sendJson(res, 404, { error: 'not_found', message: 'Route inconnue.' });
    } catch (error) {
      sendJson(res, 500, {
        error: 'internal_error',
        message: 'Erreur interne du proxy de marché.',
      });
    }
  };
}
