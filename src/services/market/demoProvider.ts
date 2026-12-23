import type { Asset, ChartRange, HistoryPoint, HistoryResult, MarketQuote } from '../../types';
import { ASSETS, getAsset } from '../../data/assets';

export const DEMO_SOURCE = 'Moteur de démonstration TradeLab';
export const DEMO_SOURCE_DETAIL =
  'Cotations et historiques générés localement pour l’entraînement. Ils ne reflètent aucun marché réel.';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const EPOCH_DAY = Math.floor(Date.UTC(2020, 0, 1) / DAY_MS);

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalSample(rng: () => number): number {
  const u1 = Math.max(rng(), 1e-9);
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.max(-3.6, Math.min(3.6, z));
}

function roundTo(value: number, precision: number): number {
  const rounded = Number(value.toFixed(precision));
  return Number.isFinite(rounded) && rounded > 0 ? rounded : value;
}

function dayIndexOf(timeMs: number): number {
  return Math.floor(timeMs / DAY_MS) - EPOCH_DAY;
}

function dayStartOf(dayIndex: number): number {
  return (EPOCH_DAY + dayIndex) * DAY_MS;
}

const seriesCache = new Map<string, number[]>();

/**
 * Série quotidienne simulée, normalisée pour que le cours de clôture du jour courant
 * corresponde au prix d'ancrage de démonstration de l'actif.
 */
function getDailySeries(asset: Asset, dayIndex: number): number[] {
  const key = `${asset.id}:${dayIndex}`;
  const cached = seriesCache.get(key);
  if (cached) return cached;

  const rng = mulberry32(hashString(`${asset.id}:daily:v1`));
  const volatility = asset.demoVolatility;
  const drift = asset.demoDrift;
  const raw: number[] = [100];
  let value = 100;
  for (let i = 1; i <= dayIndex; i += 1) {
    const shock = normalSample(rng);
    const logReturn = drift - 0.5 * volatility * volatility + volatility * shock;
    value *= Math.exp(logReturn);
    raw.push(value);
  }
  const scale = asset.basePrice / raw[dayIndex];
  const scaled = raw.map((item) => item * scale);
  seriesCache.set(key, scaled);

  if (seriesCache.size > 140) {
    const oldestKey = seriesCache.keys().next().value;
    if (oldestKey) seriesCache.delete(oldestKey);
  }
  return scaled;
}

interface IntradayNoise {
  phase1: number;
  phase2: number;
  phase3: number;
}

const noiseCache = new Map<string, IntradayNoise>();

function getNoise(asset: Asset): IntradayNoise {
  const cached = noiseCache.get(asset.id);
  if (cached) return cached;
  const rng = mulberry32(hashString(`${asset.id}:intraday:v1`));
  const noise = { phase1: rng(), phase2: rng(), phase3: rng() };
  noiseCache.set(asset.id, noise);
  return noise;
}

/** Cours simulé à un instant donné de la journée courante (chemin déterministe et lisse). */
function intradayPrice(asset: Asset, series: number[], nowMs: number, dayIndex: number): number {
  const prevClose = dayIndex > 0 ? series[dayIndex - 1] : asset.basePrice;
  const target = asset.basePrice;
  const progress = Math.max(0, Math.min(1, (nowMs - dayStartOf(dayIndex)) / DAY_MS));
  const smooth = progress * progress * (3 - 2 * progress);
  const noise = getNoise(asset);
  const wave =
    0.55 * Math.sin(2 * Math.PI * (progress * 13 + noise.phase1)) +
    0.3 * Math.sin(2 * Math.PI * (progress * 31 + noise.phase2)) +
    0.15 * Math.sin(2 * Math.PI * (progress * 67 + noise.phase3));
  const amplitude = asset.basePrice * asset.demoVolatility * 0.24 * Math.sin(Math.PI * progress) * wave;
  return Math.max(asset.basePrice * 0.05, prevClose + (target - prevClose) * smooth + amplitude);
}

function priceForHistorySample(asset: Asset, series: number[], dayIndexToday: number, timeMs: number): number {
  const sampleDay = dayIndexOf(timeMs);
  if (sampleDay >= dayIndexToday) {
    return intradayPrice(asset, series, timeMs, dayIndexToday);
  }
  const clamped = Math.max(0, Math.min(dayIndexToday, sampleDay));
  return series[clamped];
}

export function getDemoQuote(asset: Asset, nowMs: number): MarketQuote {
  const dayIndex = Math.max(1, dayIndexOf(nowMs));
  const series = getDailySeries(asset, dayIndex);
  const previousClose = series[dayIndex - 1];
  const currentRaw = intradayPrice(asset, series, nowMs, dayIndex);
  const price = roundTo(currentRaw, asset.precision);
  const prevRounded = roundTo(previousClose, asset.precision);
  const change = price - prevRounded;
  const changePercent = prevRounded > 0 ? (change / prevRounded) * 100 : 0;

  // Mini-tendance : 24 points sur la journée écoulée, dernier point = cours actuel.
  const progress = Math.max(0.02, Math.min(1, (nowMs - dayStartOf(dayIndex)) / DAY_MS));
  const sparkline: number[] = [];
  let high = price;
  let low = price;
  for (let i = 0; i < 24; i += 1) {
    const t = dayStartOf(dayIndex) + (progress * i * DAY_MS) / 23;
    const sample = i === 23 ? price : roundTo(intradayPrice(asset, series, t, dayIndex), asset.precision);
    sparkline.push(sample);
    if (sample > high) high = sample;
    if (sample < low) low = sample;
  }

  const openRaw = intradayPrice(asset, series, dayStartOf(dayIndex) + DAY_MS * 0.02, dayIndex);
  const iso = new Date(nowMs).toISOString();

  return {
    assetId: asset.id,
    price,
    currency: asset.currency,
    symbol: asset.symbol,
    source: DEMO_SOURCE,
    collectedAt: iso,
    quoteTime: iso,
    mode: 'simulated',
    isDemo: true,
    change,
    changePercent,
    previousClose: prevRounded,
    open: roundTo(openRaw, asset.precision),
    dayHigh: roundTo(high, asset.precision),
    dayLow: roundTo(low, asset.precision),
    sparkline,
  };
}

export function getDemoQuotes(nowMs: number, assets: Asset[] = ASSETS): Record<string, MarketQuote> {
  const quotes: Record<string, MarketQuote> = {};
  for (const asset of assets) {
    quotes[asset.id] = getDemoQuote(asset, nowMs);
  }
  return quotes;
}

function pointsFromSamples(asset: Asset, samples: { time: number; rawPrice: number }[]): HistoryPoint[] {
  return samples.map((sample) => ({
    time: Number.isFinite(sample.time) ? sample.time : Date.now(),
    close: roundTo(sample.rawPrice, asset.precision),
  }));
}

export function getDemoHistory(assetId: string, range: ChartRange, nowMs: number): HistoryResult {
  const asset = getAsset(assetId);
  const collectedAt = new Date(nowMs).toISOString();
  if (!asset) {
    return {
      assetId,
      range,
      points: [],
      source: DEMO_SOURCE,
      isDemo: true,
      mode: 'simulated',
      currency: 'USD',
      collectedAt,
    };
  }

  const dayIndex = Math.max(1, dayIndexOf(nowMs));
  const series = getDailySeries(asset, dayIndex);
  const currentPrice = intradayPrice(asset, series, nowMs, dayIndex);
  const samples: { time: number; rawPrice: number }[] = [];

  if (range === '1D' || range === '1W') {
    const span = range === '1D' ? DAY_MS : 7 * DAY_MS;
    const step = range === '1D' ? 30 * 60 * 1000 : 6 * HOUR_MS;
    const count = range === '1D' ? 48 : 28;
    for (let i = 0; i < count; i += 1) {
      const time = nowMs - span + (span * i) / (count - 1);
      samples.push({ time, rawPrice: priceForHistorySample(asset, series, dayIndex, time) });
    }
    // Dernier point strictement égal au cours affiché.
    samples[samples.length - 1] = { time: nowMs, rawPrice: currentPrice };
  } else if (range === '1M') {
    const start = Math.max(0, dayIndex - 30);
    for (let i = start; i < dayIndex; i += 1) {
      samples.push({ time: dayStartOf(i) + 12 * HOUR_MS, rawPrice: series[i] });
    }
    samples.push({ time: nowMs, rawPrice: currentPrice });
  } else if (range === '1Y') {
    const start = Math.max(0, dayIndex - 365);
    for (let i = start; i < dayIndex; i += 1) {
      samples.push({ time: dayStartOf(i) + 12 * HOUR_MS, rawPrice: series[i] });
    }
    samples.push({ time: nowMs, rawPrice: currentPrice });
  } else {
    const start = Math.max(0, dayIndex - 5 * 365);
    const step = Math.max(1, Math.ceil((dayIndex - start) / 260));
    for (let i = start; i < dayIndex; i += step) {
      samples.push({ time: dayStartOf(i) + 12 * HOUR_MS, rawPrice: series[i] });
    }
    samples.push({ time: nowMs, rawPrice: currentPrice });
  }

  return {
    assetId: asset.id,
    range,
    points: pointsFromSamples(asset, samples),
    source: DEMO_SOURCE,
    isDemo: true,
    mode: 'simulated',
    currency: asset.currency,
    collectedAt,
  };
}
