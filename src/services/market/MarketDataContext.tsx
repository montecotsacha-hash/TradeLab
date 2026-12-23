import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppData,
  Asset,
  ChartRange,
  HistoryResult,
  MarketProviderInfo,
  MarketQuote,
} from '../../types';
import { ASSETS, getAsset } from '../../data/assets';
import { getQuoteStatus } from '../../domain/quotes';
import { getRequiredFxPairIds } from '../../domain/currency';
import { useApp } from '../../state/AppContext';
import {
  DEMO_SOURCE,
  DEMO_SOURCE_DETAIL,
  getDemoHistory,
  getDemoQuotes,
} from './demoProvider';
import { checkMarketHealth, fetchLiveHistory, fetchLiveQuotes } from './liveClient';

const DEMO_REFRESH_MS = 15_000;
const LIVE_REFRESH_MS = 60_000;
const NOW_TICK_MS = 10_000;
const LIVE_ATTEMPT_COOLDOWN_MS = 8_000;
const HISTORY_CACHE_MS = 5 * 60_000;

export type ProviderKind = 'resolving' | 'demo' | 'live';

export type HistoryLoadResult = { ok: true; history: HistoryResult } | { ok: false; error: string };

interface MarketDataContextValue {
  ready: boolean;
  refreshing: boolean;
  providerKind: ProviderKind;
  providerInfo: MarketProviderInfo;
  quotes: Record<string, MarketQuote>;
  quoteErrors: Record<string, string>;
  loadingIds: Record<string, boolean>;
  lastRefreshAt: string | null;
  fetchError: string | null;
  now: number;
  refreshQuotes: (assetIds?: string[]) => Promise<void>;
  ensureQuotes: (assetIds: string[]) => Promise<void>;
  getHistory: (assetId: string, range: ChartRange) => Promise<HistoryLoadResult>;
}

const MarketDataContext = createContext<MarketDataContextValue | null>(null);

function buildLiveEssentials(data: AppData): string[] {
  const ids = new Set<string>();
  const currencies = new Set<string>();
  for (const position of data.positions) {
    ids.add(position.assetId);
    const asset = getAsset(position.assetId);
    if (asset && asset.currency !== data.portfolio.currency) currencies.add(asset.currency);
  }
  for (const currency of currencies) {
    for (const pairId of getRequiredFxPairIds(currency, data.portfolio.currency)) ids.add(pairId);
  }
  for (const favorite of data.favorites) ids.add(favorite);
  return [...ids].filter((id) => Boolean(getAsset(id)));
}

const FALLBACK_PROVIDER_INFO: MarketProviderInfo = {
  kind: 'demo',
  label: 'Initialisation…',
  detail: 'Détermination de la source de cotations.',
  source: DEMO_SOURCE,
  isDemo: true,
};

export function MarketDataProvider({ children }: { children: ReactNode }) {
  const { data, hydrated } = useApp();

  const [providerKind, setProviderKind] = useState<ProviderKind>('resolving');
  const [providerInfo, setProviderInfo] = useState<MarketProviderInfo>(FALLBACK_PROVIDER_INFO);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [quotes, setQuotes] = useState<Record<string, MarketQuote>>({});
  const [quoteErrors, setQuoteErrors] = useState<Record<string, string>>({});
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});
  const [lastRefreshAt, setLastRefreshAt] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const dataRef = useRef(data);
  dataRef.current = data;
  const quotesRef = useRef<Record<string, MarketQuote>>({});
  const errorsRef = useRef<Record<string, string>>({});
  const loadingRef = useRef<Set<string>>(new Set());
  const lastAttemptRef = useRef<Map<string, number>>(new Map());
  const providerKindRef = useRef<ProviderKind>('resolving');
  const readyRef = useRef(false);
  const epochRef = useRef(0);
  const historyCacheRef = useRef<Map<string, { expiresAt: number; result: HistoryLoadResult }>>(new Map());

  const commitQuotes = useCallback((next: Record<string, MarketQuote>) => {
    quotesRef.current = next;
    setQuotes(next);
  }, []);

  const commitErrors = useCallback((next: Record<string, string>) => {
    errorsRef.current = next;
    setQuoteErrors(next);
  }, []);

  const loadLiveIds = useCallback(async (rawIds: string[], epoch: number) => {
    const ids = [...new Set(rawIds)].filter((id) => Boolean(getAsset(id)) && !loadingRef.current.has(id));
    if (ids.length === 0) return;
    for (const id of ids) {
      loadingRef.current.add(id);
      lastAttemptRef.current.set(id, Date.now());
    }
    setLoadingIds((previous) => {
      const next = { ...previous };
      for (const id of ids) next[id] = true;
      return next;
    });
    setRefreshing(true);
    try {
      const result = await fetchLiveQuotes(ids);
      if (epoch !== epochRef.current) return;

      const nextQuotes = { ...quotesRef.current };
      for (const [id, quote] of Object.entries(result.quotes)) {
        if (getAsset(id)) nextQuotes[id] = quote;
      }
      commitQuotes(nextQuotes);

      const nextErrors = { ...errorsRef.current };
      for (const id of ids) delete nextErrors[id];
      for (const [id, message] of Object.entries(result.errors)) nextErrors[id] = message;
      commitErrors(nextErrors);

      if (result.networkError) {
        setFetchError(result.networkError);
      } else if (Object.keys(result.quotes).length > 0) {
        setFetchError(null);
      }
      if (result.fetchedAt || Object.keys(result.quotes).length > 0) {
        setLastRefreshAt(result.fetchedAt ?? new Date().toISOString());
      }
      setNow(Date.now());
    } finally {
      if (epoch === epochRef.current) {
        for (const id of ids) loadingRef.current.delete(id);
        setLoadingIds((previous) => {
          const next = { ...previous };
          for (const id of ids) delete next[id];
          return next;
        });
        if (loadingRef.current.size === 0) setRefreshing(false);
      }
    }
  }, [commitErrors, commitQuotes]);

  // 1. Détermination de la source (démonstration ou API via serveur).
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const epoch = epochRef.current + 1;
    epochRef.current = epoch;

    providerKindRef.current = 'resolving';
    readyRef.current = false;
    setProviderKind('resolving');
    setReady(false);
    setRefreshing(false);
    setQuotes({});
    quotesRef.current = {};
    setQuoteErrors({});
    errorsRef.current = {};
    setLoadingIds({});
    loadingRef.current.clear();
    lastAttemptRef.current.clear();
    historyCacheRef.current.clear();
    setFetchError(null);
    setLastRefreshAt(null);
    setNow(Date.now());

    const mode = data.settings.marketDataMode;

    const resolve = async () => {
      let kind: 'demo' | 'live' = 'demo';
      let info: MarketProviderInfo;

      if (mode === 'demo') {
        info = {
          kind: 'demo',
          label: 'Mode démonstration',
          detail: 'Mode démonstration forcé dans les paramètres. Toutes les cotations sont simulées.',
          source: DEMO_SOURCE,
          isDemo: true,
        };
      } else {
        const health = await checkMarketHealth();
        if (cancelled || epoch !== epochRef.current) return;
        if (health.ok) {
          kind = 'live';
          const providerId = health.health.provider ?? '';
          info = {
            kind: 'live',
            label: providerId === 'direct' ? 'Crypto & Forex réels' : 'Cotations réelles',
            detail: health.health.message ?? 'Cotations fournies par la source de marché configurée.',
            source: health.health.source ?? (providerId === 'twelvedata' ? 'Twelve Data' : 'Yahoo Finance'),
            isDemo: false,
          };
        } else {
          kind = 'demo';
          info = {
            kind: 'demo',
            label: 'Mode démonstration',
            detail: `${health.reason} Les cotations sont simulées par TradeLab.`,
            source: DEMO_SOURCE,
            isDemo: true,
          };
        }
      }

      if (cancelled || epoch !== epochRef.current) return;
      providerKindRef.current = kind;
      setProviderKind(kind);
      setProviderInfo(info);
    };

    void resolve();
    return () => {
      cancelled = true;
    };
  }, [hydrated, data.settings.marketDataMode]);

  // 2. Chargement initial des cotations pour la source retenue.
  useEffect(() => {
    if (!hydrated || providerKind === 'resolving') return;
    let cancelled = false;
    const epoch = epochRef.current;

    const load = async () => {
      if (providerKind === 'demo') {
        const nowMs = Date.now();
        const next = getDemoQuotes(nowMs);
        if (cancelled || epoch !== epochRef.current) return;
        commitQuotes(next);
        commitErrors({});
        setLastRefreshAt(new Date(nowMs).toISOString());
        setFetchError(null);
        setNow(nowMs);
        readyRef.current = true;
        setReady(true);
        return;
      }

      const essentials = buildLiveEssentials(dataRef.current);
      if (essentials.length > 0) {
        await loadLiveIds(essentials, epoch);
      }
      if (cancelled || epoch !== epochRef.current) return;
      readyRef.current = true;
      setReady(true);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [providerKind, hydrated, commitErrors, commitQuotes, loadLiveIds]);

  // 3. Rafraîchissement manuel / périodique.
  const refreshQuotes = useCallback(
    async (assetIds?: string[]) => {
      const kind = providerKindRef.current;
      if (kind === 'resolving') return;

      if (kind === 'demo') {
        const assets: Asset[] =
          assetIds && assetIds.length > 0
            ? assetIds.map((id) => getAsset(id)).filter((asset): asset is Asset => Boolean(asset))
            : ASSETS;
        if (assets.length === 0) return;
        const nowMs = Date.now();
        const freshQuotes = getDemoQuotes(nowMs, assets);
        const nextQuotes = { ...quotesRef.current, ...freshQuotes };
        commitQuotes(nextQuotes);
        const nextErrors = { ...errorsRef.current };
        for (const asset of assets) delete nextErrors[asset.id];
        commitErrors(nextErrors);
        setLastRefreshAt(new Date(nowMs).toISOString());
        setFetchError(null);
        setNow(nowMs);
        return;
      }

      const ids = assetIds && assetIds.length > 0 ? assetIds : buildLiveEssentials(dataRef.current);
      if (ids.length === 0) {
        setNow(Date.now());
        return;
      }
      await loadLiveIds(ids, epochRef.current);
    },
    [commitErrors, commitQuotes, loadLiveIds],
  );

  // 4. Chargement à la demande (fiche actif, ticket, nouveau favori).
  const ensureQuotes = useCallback(
    async (rawIds: string[]) => {
      const ids = [...new Set(rawIds)].filter((id) => Boolean(getAsset(id)));
      if (ids.length === 0) return;
      const kind = providerKindRef.current;
      if (kind === 'resolving') return;

      if (kind === 'demo') {
        const missing = ids.filter((id) => !quotesRef.current[id]);
        if (missing.length === 0) return;
        const assets = missing.map((id) => getAsset(id)).filter((asset): asset is Asset => Boolean(asset));
        const nowMs = Date.now();
        const nextQuotes = { ...quotesRef.current, ...getDemoQuotes(nowMs, assets) };
        commitQuotes(nextQuotes);
        setNow(nowMs);
        return;
      }

      const nowMs = Date.now();
      const toFetch = ids.filter((id) => {
        if (loadingRef.current.has(id)) return false;
        const current = quotesRef.current[id];
        const lastAttempt = lastAttemptRef.current.get(id) ?? 0;
        const recentlyAttempted = nowMs - lastAttempt < LIVE_ATTEMPT_COOLDOWN_MS;
        if (!current) return !recentlyAttempted;
        const status = getQuoteStatus(current, nowMs);
        if (status.usable && status.kind !== 'stale') return false;
        return !recentlyAttempted;
      });
      if (toFetch.length > 0) await loadLiveIds(toFetch, epochRef.current);
    },
    [commitQuotes, loadLiveIds],
  );

  const getHistory = useCallback(async (assetId: string, range: ChartRange): Promise<HistoryLoadResult> => {
    const asset = getAsset(assetId);
    if (!asset) return { ok: false, error: 'Actif introuvable dans le catalogue.' };
    const kind = providerKindRef.current;
    if (kind === 'demo') {
      return { ok: true, history: getDemoHistory(assetId, range, Date.now()) };
    }
    if (kind !== 'live') {
      return { ok: false, error: 'Source de cotations en cours d’initialisation.' };
    }
    const key = `${assetId}:${range}`;
    const nowMs = Date.now();
    const cached = historyCacheRef.current.get(key);
    if (cached && cached.expiresAt > nowMs) return cached.result;
    const result = await fetchLiveHistory(assetId, range);
    if (result.ok) {
      historyCacheRef.current.set(key, { expiresAt: nowMs + HISTORY_CACHE_MS, result });
    }
    return result;
  }, []);

  // 5. Rafraîchissement automatique (15 s en démo, 60 s en API) + événements système.
  useEffect(() => {
    if (!ready || providerKind === 'resolving') return;
    const intervalMs = providerKind === 'demo' ? DEMO_REFRESH_MS : LIVE_REFRESH_MS;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      if (providerKind === 'live' && typeof navigator !== 'undefined' && navigator.onLine === false) return;
      void refreshQuotes();
    }, intervalMs);

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      setNow(Date.now());
      if (providerKind === 'live' && typeof navigator !== 'undefined' && navigator.onLine === false) return;
      void refreshQuotes();
    };
    const handleOnline = () => {
      if (providerKind === 'live') void refreshQuotes();
      else void refreshQuotes();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
    };
  }, [ready, providerKind, refreshQuotes]);

  // 6. Horloge de fraîcheur : permet aux badges de passer en « périmé » sans nouvelle cotation.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), NOW_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  // 7. En mode API, charger les nouvelles positions / favoris / paires nécessaires.
  const essentials = useMemo(() => buildLiveEssentials(data), [data.positions, data.favorites, data.portfolio.currency]);
  const essentialsKey = essentials.join(',');
  useEffect(() => {
    if (providerKind !== 'live' || !ready) return;
    if (essentials.length > 0) void ensureQuotes(essentials);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerKind, ready, essentialsKey]);

  const value = useMemo<MarketDataContextValue>(
    () => ({
      ready,
      refreshing,
      providerKind,
      providerInfo,
      quotes,
      quoteErrors,
      loadingIds,
      lastRefreshAt,
      fetchError,
      now,
      refreshQuotes,
      ensureQuotes,
      getHistory,
    }),
    [
      ready,
      refreshing,
      providerKind,
      providerInfo,
      quotes,
      quoteErrors,
      loadingIds,
      lastRefreshAt,
      fetchError,
      now,
      refreshQuotes,
      ensureQuotes,
      getHistory,
    ],
  );

  return <MarketDataContext.Provider value={value}>{children}</MarketDataContext.Provider>;
}

export function useMarketData(): MarketDataContextValue {
  const context = useContext(MarketDataContext);
  if (!context) throw new Error('useMarketData doit être utilisé dans MarketDataProvider.');
  return context;
}

export { DEMO_SOURCE_DETAIL };
