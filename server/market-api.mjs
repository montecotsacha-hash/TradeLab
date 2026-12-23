// Proxy de marché côté serveur pour TradeLab.
// - Par défaut (aucune clé) : cotations réelles Yahoo Finance, lues côté serveur.
// - Si TWELVE_DATA_API_KEY est définie : Twelve Data devient la source prioritaire.
// Les clés API restent ici et ne sont jamais envoyées au navigateur.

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

// Correspondance des identifiants TradeLab vers les symboles Yahoo Finance.
const YAHOO_SYMBOLS = {
  btc: 'BTC-USD',
  eth: 'ETH-USD',
  sol: 'SOL-USD',
  xrp: 'XRP-USD',
  ada: 'ADA-USD',
  doge: 'DOGE-USD',
  ltc: 'LTC-USD',
  link: 'LINK-USD',
  aapl: 'AAPL',
  msft: 'MSFT',
  nvda: 'NVDA',
  amzn: 'AMZN',
  tsla: 'TSLA',
  spy: 'SPY',
  qqq: 'QQQ',
  voo: 'VOO',
  urth: 'URTH',
  'eur-usd': 'EURUSD=X',
  'gbp-usd': 'GBPUSD=X',
  'usd-jpy': 'USDJPY=X',
  'usd-chf': 'USDCHF=X',
  'aud-usd': 'AUDUSD=X',
  'usd-cad': 'USDCAD=X',
  'eur-gbp': 'EURGBP=X',
  spx: '^GSPC',
  ndx: '^IXIC',
  cac: '^FCHI',
  dax: '^GDAXI',
  dji: '^DJI',
  'xau-usd': 'GC=F',
  'xag-usd': 'SI=F',
  'wti-usd': 'CL=F',
  'ng-usd': 'NG=F',
  'xpt-usd': 'PL=F',
};

const YAHOO_RANGE_CONFIG = {
  '1D': { range: '1d', interval: '5m' },
  '1W': { range: '5d', interval: '30m' },
  '1M': { range: '1mo', interval: '1d' },
  '1Y': { range: '1y', interval: '1d' },
  '5Y': { range: '5y', interval: '1wk' },
};

const YAHOO_BASE = String(process.env.YAHOO_FINANCE_BASE_URL ?? 'https://query1.finance.yahoo.com').replace(/\/+$/, '');
const YAHOO_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json,text/plain,*/*',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.7',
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
      message: 'Quota du fournisseur atteint. Réessayez dans une minute.',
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
    freshnessBasis: realtime ? undefined : 'collected',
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

async function fetchYahooChart(symbol, range, interval) {
  const url = new URL(`${YAHOO_BASE}/v8/finance/chart/${encodeURIComponent(symbol)}`);
  url.searchParams.set('range', range);
  url.searchParams.set('interval', interval);
  url.searchParams.set('includePrePost', 'false');
  let response;
  try {
    response = await fetch(url, { headers: YAHOO_HEADERS, signal: AbortSignal.timeout(9000) });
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

function yahooResult(data) {
  if (!data || typeof data !== 'object') return null;
  const chart = data.chart;
  if (!chart || !Array.isArray(chart.result) || chart.result.length === 0) return null;
  return chart.result[0] ?? null;
}

function normalizeYahooQuote(asset, data, nowMs) {
  const result = yahooResult(data);
  const meta = result?.meta;
  if (!meta) return null;
  const price = toNumber(meta.regularMarketPrice ?? meta.postMarketPrice ?? meta.previousClose);
  if (price === null || price <= 0) return null;

  const previousClose = toNumber(meta.chartPreviousClose ?? meta.previousClose);
  const change = previousClose && previousClose > 0 ? price - previousClose : null;
  const changePercent = change !== null && previousClose ? (change / previousClose) * 100 : null;
  const quoteMs = toNumber(meta.regularMarketTime) ? Number(meta.regularMarketTime) * 1000 : nowMs;
  const currency = typeof meta.currency === 'string' && meta.currency.length === 3 ? meta.currency : asset.currency;

  const timestamps = Array.isArray(result.timestamp) ? result.timestamp : [];
  const closes = result?.indicators?.quote?.[0]?.close;
  const intraday = [];
  if (Array.isArray(closes)) {
    for (let i = 0; i < closes.length; i += 1) {
      const close = toNumber(closes[i]);
      if (close !== null && close > 0) intraday.push(close);
    }
  }
  const openSeries = result?.indicators?.quote?.[0]?.open;
  const firstOpen = Array.isArray(openSeries) ? toNumber(openSeries.find((value) => toNumber(value) !== null)) : null;

  return {
    assetId: asset.id,
    price,
    currency,
    symbol: asset.symbol,
    source: 'Yahoo Finance',
    collectedAt: new Date(nowMs).toISOString(),
    quoteTime: new Date(Number.isFinite(quoteMs) ? quoteMs : nowMs).toISOString(),
    freshnessBasis: 'collected',
    mode: 'delayed',
    isDemo: false,
    change,
    changePercent,
    previousClose,
    open: firstOpen ?? previousClose,
    dayHigh: toNumber(meta.regularMarketDayHigh),
    dayLow: toNumber(meta.regularMarketDayLow),
    sparkline: intraday.length >= 2 ? intraday : previousClose ? [previousClose, price] : undefined,
  };
}

function yahooHistoryPoints(data) {
  const result = yahooResult(data);
  if (!result) return [];
  const timestamps = Array.isArray(result.timestamp) ? result.timestamp : [];
  const closes = result?.indicators?.quote?.[0]?.close;
  if (!Array.isArray(closes)) return [];
  const points = [];
  for (let i = 0; i < timestamps.length; i += 1) {
    const time = toNumber(timestamps[i]);
    const close = toNumber(closes[i]);
    if (time === null || close === null || close <= 0) continue;
    points.push({ time: time * 1000, close });
  }
  return points.sort((a, b) => a.time - b.time);
}

/**
 * Crée le gestionnaire HTTP du proxy de marché.
 * @param {Record<string, string | undefined>} env
 */
export function createMarketApiHandler(env = process.env) {
  const apiKey = String(env.TWELVE_DATA_API_KEY ?? '').trim();
  const realtime = String(env.TWELVE_DATA_REALTIME ?? '').toLowerCase() === 'true';
  const baseUrl = String(env.TWELVE_DATA_BASE_URL ?? 'https://api.twelvedata.com').replace(/\/+$/, '');
  const useTwelveData = Boolean(apiKey);
  const provider = useTwelveData ? 'twelvedata' : 'yahoo';
  const mode = useTwelveData && realtime ? 'realtime' : 'delayed';
  const sourceLabel = useTwelveData ? 'Twelve Data' : 'Yahoo Finance';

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

  // ── Source par défaut : Yahoo Finance (cotations réelles, sans clé) ────────

  async function handleYahooQuotes(pending, quotes, errors, nowMs) {
    let cursor = 0;
    let networkFailures = 0;
    const worker = async () => {
      while (cursor < pending.length) {
        const asset = pending[cursor];
        cursor += 1;
        const symbol = YAHOO_SYMBOLS[asset.id];
        if (!symbol) {
          const mapped = { code: 'not_covered', message: 'Instrument non couvert par la source de marché.' };
          errors[asset.id] = mapped;
          quoteCache.set(asset.id, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
          continue;
        }
        const result = await fetchYahooChart(symbol, '1d', '5m');
        if (!result.ok || !result.data) {
          const mapped =
            result.status === 0
              ? { code: 'network_error', message: 'La source de cotations ne répond pas. Réessayez plus tard.' }
              : mapHttpError(result.status, 'quote');
          if (result.status === 0) networkFailures += 1;
          errors[asset.id] = mapped;
          quoteCache.set(asset.id, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
          continue;
        }
        const quote = normalizeYahooQuote(asset, result.data, nowMs);
        if (!quote) {
          const mapped = { code: 'invalid_data', message: 'Cotation invalide reçue de la source de marché.' };
          errors[asset.id] = mapped;
          quoteCache.set(asset.id, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
          continue;
        }
        quotes[asset.id] = quote;
        quoteCache.set(asset.id, { expiresAt: nowMs + QUOTE_CACHE_TTL_MS, quote });
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, pending.length) }, () => worker()));
    return networkFailures;
  }

  async function handleYahooQuoteRequest(ids, res, nowMs) {
    const quotes = {};
    const errors = {};
    const pending = [];

    for (const id of ids) {
      const asset = ASSET_MAP.get(id);
      if (!asset) {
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

    let networkFailures = 0;
    if (pending.length > 0) {
      networkFailures = await handleYahooQuotes(pending, quotes, errors, nowMs);
    }

    const allFailedByNetwork =
      pending.length > 0 && Object.keys(quotes).length === 0 && networkFailures === pending.length;

    sendJson(res, 200, {
      quotes,
      errors,
      fetchedAt: new Date(nowMs).toISOString(),
      source: sourceLabel,
      mode,
      providerError: allFailedByNetwork
        ? {
            code: 'network_error',
            message: 'Impossible de joindre Yahoo Finance pour le moment. Réessayez dans un instant.',
          }
        : null,
    });
  }

  async function handleYahooHistory(asset, range, res, nowMs) {
    const config = YAHOO_RANGE_CONFIG[range];
    const symbol = YAHOO_SYMBOLS[asset.id];
    if (!symbol) {
      sendJson(res, 404, { error: 'not_covered', message: 'Instrument non couvert par la source de marché.' });
      return;
    }
    const cacheKey = `${asset.id}:${range}`;
    const cached = historyCache.get(cacheKey);
    if (cached && cached.expiresAt > nowMs) {
      if (cached.history) {
        sendJson(res, 200, { history: cached.history });
      } else {
        sendJson(res, 502, { error: cached.error?.code ?? 'provider_error', message: cached.error?.message ?? 'Erreur fournisseur.' });
      }
      return;
    }

    const result = await fetchYahooChart(symbol, config.range, config.interval);
    if (!result.ok || !result.data) {
      const mapped =
        result.status === 0
          ? { code: 'network_error', message: 'La source de cotations ne répond pas. Réessayez plus tard.' }
          : mapHttpError(result.status, 'history');
      historyCache.set(cacheKey, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
      sendJson(res, 502, { error: mapped.code, message: mapped.message });
      return;
    }

    const points = yahooHistoryPoints(result.data);
    if (points.length === 0) {
      const mapped = { code: 'empty_history', message: 'Aucune donnée historique disponible pour cet intervalle.' };
      historyCache.set(cacheKey, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
      sendJson(res, 502, { error: mapped.code, message: mapped.message });
      return;
    }

    const history = {
      assetId: asset.id,
      range,
      points,
      source: sourceLabel,
      isDemo: false,
      mode: 'delayed',
      currency: asset.currency,
      collectedAt: new Date(nowMs).toISOString(),
    };
    historyCache.set(cacheKey, { expiresAt: nowMs + HISTORY_CACHE_TTL_MS, history });
    sendJson(res, 200, { history });
  }

  // ── Twelve Data (utilisé si une clé API est fournie) ───────────────────────

  async function handleQuotes(url, res) {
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
    if (!useTwelveData) {
      await handleYahooQuoteRequest(ids, res, nowMs);
      return;
    }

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
            ? { code: 'network_error', message: 'Le fournisseur de cotations ne répond pas. Réessayez plus tard.' }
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
            const entry = single ? data : data[symbol] ?? data[asset.id];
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
      source: sourceLabel,
      mode,
      providerError,
    });
  }

  async function handleHistory(url, res) {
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
    if (!useTwelveData) {
      await handleYahooHistory(asset, range, res, nowMs);
      return;
    }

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
          ? { code: 'network_error', message: 'Le fournisseur de cotations ne répond pas. Réessayez plus tard.' }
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
      source: sourceLabel,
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
          provider,
          configured: true,
          status: 'ready',
          mode,
          realtime: mode === 'realtime',
          cacheTtlSeconds: QUOTE_CACHE_TTL_MS / 1000,
          source: sourceLabel,
          message: useTwelveData
            ? `Proxy Twelve Data prêt (cotations présentées comme « ${realtime ? 'temps réel' : 'différé'} »).`
            : 'Cotations réelles Yahoo Finance via le proxy TradeLab (différées, sans clé API).',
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
