// Worker Sites pour TradeLab : sert la PWA compilée (dist/) et le proxy de
// marché Yahoo Finance sous /api/market/*. Aucune clé API n'est nécessaire.

const ASSETS = {
  btc: ['USD', 'BTC', 'BTC-USD'],
  eth: ['USD', 'ETH', 'ETH-USD'],
  sol: ['USD', 'SOL', 'SOL-USD'],
  xrp: ['USD', 'XRP', 'XRP-USD'],
  ada: ['USD', 'ADA', 'ADA-USD'],
  doge: ['USD', 'DOGE', 'DOGE-USD'],
  ltc: ['USD', 'LTC', 'LTC-USD'],
  link: ['USD', 'LINK', 'LINK-USD'],
  aapl: ['USD', 'AAPL', 'AAPL'],
  msft: ['USD', 'MSFT', 'MSFT'],
  nvda: ['USD', 'NVDA', 'NVDA'],
  amzn: ['USD', 'AMZN', 'AMZN'],
  tsla: ['USD', 'TSLA', 'TSLA'],
  spy: ['USD', 'SPY', 'SPY'],
  qqq: ['USD', 'QQQ', 'QQQ'],
  voo: ['USD', 'VOO', 'VOO'],
  urth: ['USD', 'URTH', 'URTH'],
  'eur-usd': ['USD', 'EUR/USD', 'EURUSD=X'],
  'gbp-usd': ['USD', 'GBP/USD', 'GBPUSD=X'],
  'usd-jpy': ['JPY', 'USD/JPY', 'USDJPY=X'],
  'usd-chf': ['CHF', 'USD/CHF', 'USDCHF=X'],
  'aud-usd': ['USD', 'AUD/USD', 'AUDUSD=X'],
  'usd-cad': ['CAD', 'USD/CAD', 'USDCAD=X'],
  'eur-gbp': ['GBP', 'EUR/GBP', 'EURGBP=X'],
  spx: ['USD', 'SPX', '^GSPC'],
  ndx: ['USD', 'NDX', '^IXIC'],
  cac: ['EUR', 'CAC', '^FCHI'],
  dax: ['EUR', 'DAX', '^GDAXI'],
  dji: ['USD', 'DJI', '^DJI'],
  'xau-usd': ['USD', 'XAU/USD', 'GC=F'],
  'xag-usd': ['USD', 'XAG/USD', 'SI=F'],
  'wti-usd': ['USD', 'WTI/USD', 'CL=F'],
  'ng-usd': ['USD', 'NG/USD', 'NG=F'],
  'xpt-usd': ['USD', 'XPT/USD', 'PL=F'],
};

// En-têtes « aucun cache » : navigateur, CDN Cloudflare et caches intermédiaires.
// Le CDN de la plateforme peut encore conserver une copie de courte durée pendant un
// déploiement ; ces en-têtes limitent les autres caches.
const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  'CDN-Cache-Control': 'no-store',
  'Cloudflare-CDN-Cache-Control': 'no-store',
};

function applyNoStore(headers) {
  for (const [name, value] of Object.entries(NO_STORE_HEADERS)) headers.set(name, value);
}

const QUOTE_CACHE_TTL_MS = 45_000;
const ERROR_CACHE_TTL_MS = 12_000;
const HISTORY_CACHE_TTL_MS = 5 * 60_000;

const YAHOO_RANGES = {
  '1D': { range: '1d', interval: '5m' },
  '1W': { range: '5d', interval: '30m' },
  '1M': { range: '1mo', interval: '1d' },
  '1Y': { range: '1y', interval: '1d' },
  '5Y': { range: '5y', interval: '1wk' },
};

const YAHOO_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json,text/plain,*/*',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.7',
};

const quoteCache = new Map();
const historyCache = new Map();

function json(payload, status = 200, method = 'GET') {
  return new Response(method === 'HEAD' ? null : JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function mapHttpError(status, context = 'quote') {
  if (status === 429) return { code: 'quota_exceeded', message: 'Quota du fournisseur atteint. Réessayez dans une minute.' };
  if (status === 404 || status === 400) {
    return {
      code: 'not_covered',
      message:
        context === 'history'
          ? 'Historique indisponible chez le fournisseur pour cet instrument ou cet intervalle.'
          : 'Instrument non couvert par le fournisseur ou requête invalide.',
    };
  }
  if (status >= 500) return { code: 'provider_unavailable', message: 'Le fournisseur de cotations est temporairement indisponible.' };
  return { code: 'provider_error', message: 'Le fournisseur n’a pas pu fournir la donnée demandée.' };
}

function toNumber(value) {
  if (value === null || value === undefined) return null;
  const parsed = Number(String(value).replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

function yahooResult(data) {
  const chart = data && typeof data === 'object' ? data.chart : null;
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

  const closes = result?.indicators?.quote?.[0]?.close;
  const intraday = [];
  if (Array.isArray(closes)) {
    for (const value of closes) {
      const close = toNumber(value);
      if (close !== null && close > 0) intraday.push(close);
    }
  }
  const openSeries = result?.indicators?.quote?.[0]?.open;
  const firstOpen = Array.isArray(openSeries)
    ? toNumber(openSeries.find((value) => toNumber(value) !== null))
    : null;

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

async function fetchYahooChart(env, symbol, range, interval) {
  const base = String(env.YAHOO_FINANCE_BASE_URL ?? 'https://query1.finance.yahoo.com').replace(/\/+$/, '');
  const url = new URL(`${base}/v8/finance/chart/${encodeURIComponent(symbol)}`);
  url.searchParams.set('range', range);
  url.searchParams.set('interval', interval);
  url.searchParams.set('includePrePost', 'false');
  let response;
  try {
    response = await fetch(url.toString(), { headers: YAHOO_HEADERS, signal: AbortSignal.timeout(9000) });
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

function assetFromId(id) {
  const entry = ASSETS[id];
  if (!entry) return null;
  return { id, currency: entry[0], symbol: entry[1], yahoo: entry[2] };
}

async function handleQuotes(env, url, method) {
  const ids = [
    ...new Set(
      String(url.searchParams.get('ids') ?? '')
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  ].slice(0, 40);
  if (ids.length === 0) return json({ error: 'bad_request', message: 'Paramètre « ids » manquant.' }, 400, method);

  const nowMs = Date.now();
  const quotes = {};
  const errors = {};
  const pending = [];

  for (const id of ids) {
    const asset = assetFromId(id);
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

  let cursor = 0;
  let networkFailures = 0;
  const worker = async () => {
    while (cursor < pending.length) {
      const asset = pending[cursor];
      cursor += 1;
      const result = await fetchYahooChart(env, asset.yahoo, '1d', '5m');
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
  if (pending.length > 0) {
    await Promise.all(Array.from({ length: Math.min(4, pending.length) }, () => worker()));
  }

  const allFailedByNetwork = pending.length > 0 && Object.keys(quotes).length === 0 && networkFailures === pending.length;
  return json(
    {
      quotes,
      errors,
      fetchedAt: new Date(nowMs).toISOString(),
      source: 'Yahoo Finance',
      mode: 'delayed',
      providerError: allFailedByNetwork
        ? { code: 'network_error', message: 'Impossible de joindre Yahoo Finance pour le moment. Réessayez dans un instant.' }
        : null,
    },
    200,
    method,
  );
}

async function handleHistory(env, url, method) {
  const id = String(url.searchParams.get('id') ?? '').trim();
  const range = String(url.searchParams.get('range') ?? '').trim();
  const asset = assetFromId(id);
  if (!asset) return json({ error: 'unknown_asset', message: 'Actif inconnu dans le catalogue.' }, 404, method);
  const config = YAHOO_RANGES[range];
  if (!config) return json({ error: 'bad_range', message: 'Intervalle de graphique non pris en charge.' }, 400, method);

  const nowMs = Date.now();
  const cacheKey = `${id}:${range}`;
  const cached = historyCache.get(cacheKey);
  if (cached && cached.expiresAt > nowMs) {
    if (cached.history) return json({ history: cached.history }, 200, method);
    return json({ error: cached.error?.code ?? 'provider_error', message: cached.error?.message ?? 'Erreur fournisseur.' }, 502, method);
  }

  const result = await fetchYahooChart(env, asset.yahoo, config.range, config.interval);
  if (!result.ok || !result.data) {
    const mapped =
      result.status === 0
        ? { code: 'network_error', message: 'La source de cotations ne répond pas. Réessayez plus tard.' }
        : mapHttpError(result.status, 'history');
    historyCache.set(cacheKey, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
    return json({ error: mapped.code, message: mapped.message }, 502, method);
  }

  const points = yahooHistoryPoints(result.data);
  if (points.length === 0) {
    const mapped = { code: 'empty_history', message: 'Aucune donnée historique disponible pour cet intervalle.' };
    historyCache.set(cacheKey, { expiresAt: nowMs + ERROR_CACHE_TTL_MS, error: mapped });
    return json({ error: mapped.code, message: mapped.message }, 502, method);
  }

  const history = {
    assetId: asset.id,
    range,
    points,
    source: 'Yahoo Finance',
    isDemo: false,
    mode: 'delayed',
    currency: asset.currency,
    collectedAt: new Date(nowMs).toISOString(),
  };
  historyCache.set(cacheKey, { expiresAt: nowMs + HISTORY_CACHE_TTL_MS, history });
  return json({ history }, 200, method);
}

async function handleMarketApi(request, env, url) {
  const method = request.method === 'HEAD' ? 'HEAD' : 'GET';
  const pathname = url.pathname.replace(/\/+$/, '') || '/';

  if (pathname === '/health') {
    return json(
      {
        ok: true,
        provider: 'yahoo',
        configured: true,
        status: 'ready',
        mode: 'delayed',
        realtime: false,
        cacheTtlSeconds: QUOTE_CACHE_TTL_MS / 1000,
        source: 'Yahoo Finance',
        message: 'Cotations réelles Yahoo Finance via le proxy TradeLab (différées, sans clé API).',
      },
      200,
      method,
    );
  }
  if (pathname === '/quotes') return handleQuotes(env, url, method);
  if (pathname === '/history') return handleHistory(env, url, method);
  return json({ error: 'not_found', message: 'Route inconnue.' }, 404, method);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/market' || url.pathname.startsWith('/api/market/')) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return json({ error: 'method_not_allowed', message: 'Méthode non autorisée.' }, 405);
      }
      const subPath = url.pathname.slice('/api/market'.length) || '/';
      const apiUrl = new URL(subPath + url.search, url.origin);
      try {
        return await handleMarketApi(request, env, apiUrl);
      } catch {
        return json({ error: 'internal_error', message: 'Erreur interne du proxy de marché.' }, 500);
      }
    }
    const assetResponse = await env.ASSETS.fetch(request);
    const headers = new Headers(assetResponse.headers);
    let changed = false;
    const contentType = (headers.get('content-type') ?? '').toLowerCase();
    const isHtml = contentType.includes('text/html');
    if (url.pathname.startsWith('/assets/')) {
      if (assetResponse.ok && !isHtml) {
        // Les fichiers de /assets/ portent une empreinte de contenu : cache long et immuable.
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        changed = true;
      } else if (isHtml) {
        // Fichier hashé absent (déploiement encore en cours de propagation, ancien chunk
        // d'une page en cache…) : le repli SPA renvoie normalement index.html avec un
        // statut 200. Ne jamais servir ni mettre en cache ce HTML à la place d'un script,
        // d'une feuille de style ou d'une police : le navigateur refuserait le module.
        return new Response(request.method === 'HEAD' ? null : 'Ressource introuvable.', {
          status: 404,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            ...NO_STORE_HEADERS,
          },
        });
      } else if (!assetResponse.ok) {
        // Réponse d'erreur : ne jamais la mettre en cache.
        applyNoStore(headers);
        changed = true;
      }
    } else if (
      assetResponse.ok &&
      (isHtml ||
        url.pathname === '/' ||
        url.pathname === '/index.html' ||
        url.pathname === '/sw.js' ||
        url.pathname === '/manifest.webmanifest' ||
        url.pathname === '/offline.html')
    ) {
      // Ces fichiers ne doivent pas être retenus par le navigateur ni par un cache intermédiaire :
      // le service worker et la page doivent toujours voir le déploiement courant.
      applyNoStore(headers);
      changed = true;
    }
    if (changed) {
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }
    return assetResponse;
  },
};
