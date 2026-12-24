import type { Asset, ChartRange, HistoryResult, MarketQuote } from '../../types';
import { ASSET_MAP, getAsset } from '../../data/assets';

const API_BASE = (import.meta.env.VITE_MARKET_API_URL || '/api/market').replace(/\/+$/, '');
const YAHOO_DIRECT = 'https://query1.finance.yahoo.com';
const YAHOO_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const YAHOO_SYMBOLS: Record<string, string> = {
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

const YAHOO_HISTORY: Record<ChartRange, { range: string; interval: string }> = {
  '1D': { range: '1d', interval: '5m' },
  '1W': { range: '5d', interval: '30m' },
  '1M': { range: '1mo', interval: '1d' },
  '1Y': { range: '1y', interval: '1d' },
  '5Y': { range: '5y', interval: '1wk' },
};

const BINANCE_SYMBOLS: Record<string, string> = {
  btc: 'BTCUSDT',
  eth: 'ETHUSDT',
  sol: 'SOLUSDT',
  xrp: 'XRPUSDT',
  ada: 'ADAUSDT',
  doge: 'DOGEUSDT',
  ltc: 'LTCUSDT',
  link: 'LINKUSDT',
};

const BINANCE_HISTORY: Record<ChartRange, { interval: string; limit: number }> = {
  '1D': { interval: '5m', limit: 288 },
  '1W': { interval: '30m', limit: 336 },
  '1M': { interval: '4h', limit: 180 },
  '1Y': { interval: '1d', limit: 365 },
  '5Y': { interval: '1w', limit: 260 },
};

export interface MarketHealth {
  ok: boolean;
  configured: boolean;
  status: string;
  mode?: 'realtime' | 'delayed';
  message?: string;
  provider?: string;
  source?: string;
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

async function fetchJson(
  url: string,
  timeoutMs: number,
  headers: Record<string, string> = {},
): Promise<{ response: Response; data: unknown }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json', ...headers },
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

function num(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function yahooResult(data: unknown): Record<string, unknown> | null {
  if (!isRecord(data) || !isRecord(data.chart) || !Array.isArray(data.chart.result)) return null;
  const first = data.chart.result[0];
  return isRecord(first) ? first : null;
}

function yahooHistoryPoints(data: unknown): { time: number; close: number }[] {
  const result = yahooResult(data);
  if (!result) return [];
  const timestamps = Array.isArray(result.timestamp) ? result.timestamp : [];
  const indicators = isRecord(result.indicators) ? result.indicators : null;
  const quote = indicators && Array.isArray(indicators.quote) && isRecord(indicators.quote[0]) ? indicators.quote[0] : null;
  const closes = quote && Array.isArray(quote.close) ? quote.close : [];
  const points: { time: number; close: number }[] = [];
  for (let i = 0; i < timestamps.length; i += 1) {
    const time = num(timestamps[i]);
    const close = num(closes[i]);
    if (time === null || close === null || close <= 0) continue;
    points.push({ time: time * 1000, close });
  }
  return points.sort((a, b) => a.time - b.time);
}

function parseYahooQuote(asset: Asset, data: unknown, nowMs: number): MarketQuote | null {
  const result = yahooResult(data);
  const meta = result && isRecord(result.meta) ? result.meta : null;
  if (!meta) return null;
  const price = num(meta.regularMarketPrice ?? meta.postMarketPrice ?? meta.previousClose);
  if (price === null || price <= 0) return null;
  const previousClose = num(meta.chartPreviousClose ?? meta.previousClose);
  const change = previousClose && previousClose > 0 ? price - previousClose : null;
  const changePercent = change !== null && previousClose ? (change / previousClose) * 100 : null;
  const quoteSec = num(meta.regularMarketTime);
  const quoteMs = quoteSec ? quoteSec * 1000 : nowMs;
  const metaCurrency = typeof meta.currency === 'string' && meta.currency.length === 3 ? meta.currency : asset.currency;

  const indicators = isRecord(result?.indicators) ? result.indicators : null;
  const quote = indicators && Array.isArray(indicators.quote) && isRecord(indicators.quote[0]) ? indicators.quote[0] : null;
  const closes = quote && Array.isArray(quote.close) ? quote.close : [];
  const intraday = closes.map(num).filter((value): value is number => value !== null && value > 0);
  const opens = quote && Array.isArray(quote.open) ? quote.open : [];
  const firstOpen = opens.map(num).find((value): value is number => value !== null) ?? previousClose ?? null;

  return {
    assetId: asset.id,
    price,
    currency: metaCurrency,
    symbol: asset.symbol,
    source: 'Yahoo Finance',
    collectedAt: new Date(nowMs).toISOString(),
    quoteTime: new Date(Number.isFinite(quoteMs) ? quoteMs : nowMs).toISOString(),
    freshnessBasis: 'collected',
    mode: 'delayed',
    change,
    changePercent,
    previousClose,
    open: firstOpen,
    dayHigh: num(meta.regularMarketDayHigh),
    dayLow: num(meta.regularMarketDayLow),
    sparkline: intraday.length >= 2 ? intraday : previousClose ? [previousClose, price] : undefined,
  };
}

/**
 * Vérifie si le proxy de marché répond, sinon tente un accès direct
 * (utile dans l'application Android où le proxy local n'existe pas).
 */
export async function checkMarketHealth(): Promise<
  { ok: true; health: MarketHealth } | { ok: false; reason: string }
> {
  let proxyReason = 'Aucun serveur de cotations configuré n’a répondu.';
  try {
    const { response, data } = await fetchJson(`${API_BASE}/health`, 3500);
    if (response.ok && isRecord(data)) {
      if (data.ok === true && data.configured === true && data.status === 'ready') {
        return {
          ok: true,
          health: {
            ok: true,
            configured: true,
            status: 'ready',
            mode: data.mode === 'realtime' ? 'realtime' : 'delayed',
            message: typeof data.message === 'string' ? data.message : undefined,
            provider: typeof data.provider === 'string' ? data.provider : 'twelvedata',
            source: typeof data.source === 'string' ? data.source : undefined,
          },
        };
      }
      proxyReason =
        typeof data.message === 'string' ? data.message : 'Le serveur de cotations est indisponible.';
    }
  } catch {
    // Proxy absent : on tente les sources publiques directes ci-dessous.
  }

  // Accès direct Yahoo Finance (autorisé dans l'APK via le client HTTP natif Capacitor).
  try {
    const { response, data } = await fetchJson(
      `${YAHOO_DIRECT}/v8/finance/chart/AAPL?range=1d&interval=1d`,
      3500,
      { 'User-Agent': YAHOO_UA },
    );
    if (response.ok && yahooResult(data)) {
      return {
        ok: true,
        health: {
          ok: true,
          configured: true,
          status: 'ready',
          mode: 'delayed',
          provider: 'yahoo-direct',
          source: 'Yahoo Finance',
          message: 'Cotations réelles Yahoo Finance (accès direct, différées).',
        },
      };
    }
  } catch {
    // CORS ou réseau : on tente Binance (crypto) ci-dessous.
  }

  try {
    const { response } = await fetchJson('https://api.binance.com/api/v3/ping', 3000);
    if (response.ok) {
      return {
        ok: true,
        health: {
          ok: true,
          configured: true,
          status: 'ready',
          mode: 'delayed',
          provider: 'direct',
          source: 'Binance / ExchangeRate-API',
          message:
            'Cotations publiques directes : Binance pour la crypto et ExchangeRate-API pour le forex. Les actions, indices et matières premières demandent le proxy serveur.',
        },
      };
    }
  } catch {
    // Aucune source joignable.
  }

  return { ok: false, reason: proxyReason };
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
    (value.mode === 'realtime' || value.mode === 'delayed')
  );
}

function parseProviderError(data: unknown, fallback: string): string {
  if (isRecord(data) && typeof data.message === 'string' && data.message.trim() !== '') return data.message;
  return fallback;
}

const LIVE_BATCH_SIZE = 8;

async function fetchDirectYahooQuote(asset: Asset): Promise<MarketQuote | null> {
  const symbol = YAHOO_SYMBOLS[asset.id];
  if (!symbol) return null;
  const { response, data } = await fetchJson(
    `${YAHOO_DIRECT}/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=5m&includePrePost=false`,
    8000,
    { 'User-Agent': YAHOO_UA },
  );
  if (!response.ok) return null;
  return parseYahooQuote(asset, data, Date.now());
}

async function fetchBinanceQuote(asset: Asset): Promise<MarketQuote | null> {
  const symbol = BINANCE_SYMBOLS[asset.id];
  if (!symbol) return null;
  const [tickerRes, klinesRes] = await Promise.all([
    fetchJson(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`, 8000),
    fetchJson(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=1h&limit=24`, 8000).catch(() => null),
  ]);
  const ticker = tickerRes.data;
  if (!tickerRes.response.ok || !isRecord(ticker)) return null;
  const price = num(ticker.lastPrice);
  if (price === null || price <= 0) return null;
  const previousClose = num(ticker.prevClosePrice) ?? num(ticker.openPrice);
  const change = num(ticker.priceChange) ?? (previousClose ? price - previousClose : null);
  const changePercent =
    num(ticker.priceChangePercent) ?? (previousClose && previousClose > 0 ? ((price - previousClose) / previousClose) * 100 : null);
  const closeTime = num(ticker.closeTime) ?? Date.now();
  let sparkline: number[] | undefined;
  if (klinesRes && Array.isArray(klinesRes.data)) {
    const closes = klinesRes.data
      .map((row) => (Array.isArray(row) ? num(row[4]) : null))
      .filter((value): value is number => value !== null && value > 0);
    if (closes.length >= 2) {
      sparkline = closes;
      if (price > 0) sparkline = [...sparkline.slice(0, -1), price];
    }
  }
  return {
    assetId: asset.id,
    price,
    currency: asset.currency,
    symbol: asset.symbol,
    source: 'Binance',
    collectedAt: new Date().toISOString(),
    quoteTime: new Date(closeTime).toISOString(),
    mode: 'realtime',
    change,
    changePercent,
    previousClose,
    open: num(ticker.openPrice),
    dayHigh: num(ticker.highPrice),
    dayLow: num(ticker.lowPrice),
    sparkline,
  };
}

async function fetchDailyFxQuote(asset: Asset): Promise<MarketQuote | null> {
  if (asset.category !== 'forex') return null;
  const [base, quote] = asset.symbol.split('/');
  if (!base || !quote) return null;
  try {
    const { response, data } = await fetchJson(`https://open.er-api.com/v6/latest/${base}`, 8000);
    if (!response.ok || !isRecord(data) || !isRecord(data.rates)) return null;
    const price = num(data.rates[quote]);
    if (price === null || price <= 0) return null;
    const updateUnix = num(data.time_last_update_unix);
    const updateMs = updateUnix ? updateUnix * 1000 : Date.now();
    return {
      assetId: asset.id,
      price,
      currency: asset.currency,
      symbol: asset.symbol,
      source: 'ExchangeRate-API (quotidien)',
      collectedAt: new Date().toISOString(),
      quoteTime: new Date(updateMs).toISOString(),
      freshnessBasis: 'collected',
      mode: 'delayed',
        change: null,
      changePercent: null,
      previousClose: null,
    };
  } catch {
    return null;
  }
}

async function fetchDirectQuote(asset: Asset): Promise<{ quote?: MarketQuote; error?: string }> {
  const symbol = YAHOO_SYMBOLS[asset.id];
  if (symbol) {
    try {
      const quote = await fetchDirectYahooQuote(asset);
      if (quote) return { quote };
    } catch {
      // On essaie les sources publiques CORS ci-dessous.
    }
  }
  if (asset.category === 'crypto') {
    try {
      const quote = await fetchBinanceQuote(asset);
      if (quote) return { quote };
    } catch {
      // Source suivante.
    }
  }
  if (asset.category === 'forex') {
    const quote = await fetchDailyFxQuote(asset);
    if (quote) return { quote };
  }
  return {
    error:
      asset.category === 'crypto' || asset.category === 'forex'
        ? 'Cotation momentanément indisponible en accès direct.'
        : 'Cotation réelle indisponible sans le proxy serveur TradeLab. Lancez « npm run dev » ou « npm start ».',
  };
}

async function fetchDirectQuotes(assetIds: string[]): Promise<LiveQuotesResult> {
  const quotes: Record<string, MarketQuote> = {};
  const errors: Record<string, string> = {};
  const queue = assetIds.map((id) => getAsset(id)).filter((asset): asset is Asset => Boolean(asset));
  let cursor = 0;
  const worker = async () => {
    while (cursor < queue.length) {
      const asset = queue[cursor];
      cursor += 1;
      const outcome = await fetchDirectQuote(asset);
      if (outcome.quote) quotes[asset.id] = outcome.quote;
      else errors[asset.id] = outcome.error ?? 'Cotation indisponible.';
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, queue.length) }, () => worker()));
  return { quotes, errors, fetchedAt: new Date().toISOString(), networkError: null };
}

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

  let proxyBroken = false;
  const batches: string[][] = [];
  for (let i = 0; i < uniqueIds.length; i += LIVE_BATCH_SIZE) {
    batches.push(uniqueIds.slice(i, i + LIVE_BATCH_SIZE));
  }
  let cursor = 0;
  // Les lots partent en parallèle (3 au maximum) : 34 actifs tiennent en 2 vagues au lieu de 5.
  const worker = async () => {
    while (!proxyBroken && cursor < batches.length) {
      const batch = batches[cursor];
      cursor += 1;
      try {
        const { response, data } = await fetchJson(
          `${API_BASE}/quotes?ids=${encodeURIComponent(batch.join(','))}`,
          14000,
        );
        if (!isRecord(data)) {
          proxyBroken = true;
          return;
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
            errors[id] =
              isRecord(rawError) && typeof rawError.message === 'string'
                ? rawError.message
                : parseProviderError(rawError, 'Cotation indisponible chez le fournisseur.');
          }
        }
        if (typeof data.fetchedAt === 'string') fetchedAt = data.fetchedAt;
        if (typeof data.providerError === 'object' && data.providerError !== null) {
          networkError = parseProviderError(data.providerError, 'Le fournisseur de cotations est indisponible.');
        }
      } catch {
        proxyBroken = true;
        return;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, batches.length) }, () => worker()));

  if (proxyBroken) {
    const missing = uniqueIds.filter((id) => !quotes[id]);
    const direct = await fetchDirectQuotes(missing);
    Object.assign(quotes, direct.quotes);
    Object.assign(errors, direct.errors);
    fetchedAt = direct.fetchedAt;
    networkError = null;
  }

  return { quotes, errors, fetchedAt, networkError };
}

async function fetchBinanceHistory(asset: Asset, range: ChartRange): Promise<LiveHistoryResult> {
  const symbol = BINANCE_SYMBOLS[asset.id];
  if (!symbol) return { ok: false, error: 'Historique indisponible pour cet actif.' };
  const config = BINANCE_HISTORY[range];
  try {
    const { response, data } = await fetchJson(
      `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${config.interval}&limit=${config.limit}`,
      10000,
    );
    if (!response.ok || !Array.isArray(data)) {
      return { ok: false, error: 'Historique indisponible chez Binance pour cet intervalle.' };
    }
    const points = data
      .map((row) => {
        if (!Array.isArray(row)) return null;
        const time = num(row[0]);
        const close = num(row[4]);
        if (time === null || close === null || close <= 0) return null;
        return { time, close };
      })
      .filter((point): point is { time: number; close: number } => point !== null);
    if (points.length === 0) return { ok: false, error: 'Aucune donnée historique disponible pour cet intervalle.' };
    return {
      ok: true,
      history: {
        assetId: asset.id,
        range,
        points,
        source: 'Binance',
            mode: 'realtime',
        currency: asset.currency,
        collectedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { ok: false, error: 'Impossible de joindre Binance pour charger l’historique.' };
  }
}

export async function fetchLiveHistory(assetId: string, range: ChartRange): Promise<LiveHistoryResult> {
  try {
    const { response, data } = await fetchJson(
      `${API_BASE}/history?id=${encodeURIComponent(assetId)}&range=${encodeURIComponent(range)}`,
      14000,
    );
    if (response.ok && isRecord(data) && isRecord(data.history)) {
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
      if (points.length > 0) {
        return {
          ok: true,
          history: {
            assetId,
            range,
            points,
            source: typeof raw.source === 'string' ? raw.source : 'Yahoo Finance',
                    mode: raw.mode === 'realtime' ? 'realtime' : 'delayed',
            currency: typeof raw.currency === 'string' ? raw.currency : 'USD',
            collectedAt: typeof raw.collectedAt === 'string' ? raw.collectedAt : new Date().toISOString(),
          },
        };
      }
    }
  } catch {
    // Proxy absent : on passe aux sources directes.
  }

  const asset = ASSET_MAP[assetId];
  if (!asset) return { ok: false, error: 'Actif introuvable dans le catalogue.' };

  // Accès direct Yahoo Finance (APK / environnement sans proxy).
  const symbol = YAHOO_SYMBOLS[assetId];
  if (symbol) {
    try {
      const config = YAHOO_HISTORY[range];
      const { response, data } = await fetchJson(
        `${YAHOO_DIRECT}/v8/finance/chart/${encodeURIComponent(symbol)}?range=${config.range}&interval=${config.interval}&includePrePost=false`,
        10000,
        { 'User-Agent': YAHOO_UA },
      );
      if (response.ok) {
        const points = yahooHistoryPoints(data);
        if (points.length > 0) {
          return {
            ok: true,
            history: {
              assetId,
              range,
              points,
              source: 'Yahoo Finance',
                        mode: 'delayed',
              currency: asset.currency,
              collectedAt: new Date().toISOString(),
            },
          };
        }
      }
    } catch {
      // Source suivante.
    }
  }

  if (asset.category === 'crypto') {
    return fetchBinanceHistory(asset, range);
  }

  return {
    ok: false,
    error: 'Historique indisponible sans le proxy serveur TradeLab pour cet actif.',
  };
}
