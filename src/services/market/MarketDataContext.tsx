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
  ChartRange,
  HistoryResult,
  MarketProviderInfo,
  MarketQuote,
} from '../../types';
import { getAsset } from '../../data/assets';
import { getQuoteStatus } from '../../domain/quotes';
import { useApp } from '../../state/AppContext';
import { checkMarketHealth, fetchLiveHistory, fetchLiveQuotes } from './liveClient';

const LIVE_REFRESH_MS = 60_000;
const NOW_TICK_MS = 30_000;
const LIVE_ATTEMPT_COOLDOWN_MS = 8_000;
const HISTORY_CACHE_MS = 5 * 60_000;

export type ProviderKind = 'resolving' | 'live' | 'unavailable';

export type HistoryLoadResult = { ok: true; history: HistoryResult } | { ok: false; error: string };

/** Actions stables : ne changent jamais, donc aucun composant ne se re-rend à cause d'elles. */
interface MarketActionsValue {
  refreshQuotes: (assetIds?: string[]) => Promise<void>;
  ensureQuotes: (assetIds: string[]) => Promise<void>;
  getHistory: (assetId: string, range: ChartRange) => Promise<HistoryLoadResult>;
}

/** État de la source : change rarement (démarrage, actualisation, erreur réseau). */
interface MarketStatusValue {
  ready: boolean;
  refreshing: boolean;
  providerKind: ProviderKind;
  providerInfo: MarketProviderInfo;
  lastRefreshAt: string | null;
  fetchError: string | null;
}

/** Données de marché : changent à chaque lot de cotations ou tick de fraîcheur. */
interface MarketQuotesValue {
  quotes: Record<string, MarketQuote>;
  quoteErrors: Record<string, string>;
  loadingIds: Record<string, boolean>;
  now: number;
}

const MarketActionsContext = createContext<MarketActionsValue | null>(null);
const MarketStatusContext = createContext<MarketStatusValue | null>(null);
const MarketQuotesContext = createContext<MarketQuotesValue | null>(null);

function buildEssentials(data: AppData): string[] {
  return [...new Set(data.favorites)].filter((id) => Boolean(getAsset(id)));
}

const FALLBACK_PROVIDER_INFO: MarketProviderInfo = {
  kind: 'unavailable',
  label: 'Initialisation…',
  detail: 'Détermination de la source de cotations.',
  source: 'Aucune source',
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

  // 1. Détermination de la source de cotations (API via serveur ou accès public direct).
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

    const resolve = async () => {
      const health = await checkMarketHealth();
      if (cancelled || epoch !== epochRef.current) return;

      if (health.ok) {
        const providerId = health.health.provider ?? '';
        providerKindRef.current = 'live';
        setProviderKind('live');
        setProviderInfo({
          kind: 'live',
          label: providerId === 'direct' ? 'Crypto & Forex réels' : 'Cotations réelles',
          detail: health.health.message ?? 'Cotations fournies par la source de marché configurée.',
          source: health.health.source ?? (providerId === 'twelvedata' ? 'Twelve Data' : 'Yahoo Finance'),
        });
      } else {
        providerKindRef.current = 'unavailable';
        setProviderKind('unavailable');
        setProviderInfo({
          kind: 'unavailable',
          label: 'Cotations indisponibles',
          detail: health.reason,
          source: 'Aucune source',
        });
      }
    };

    void resolve();
    return () => {
      cancelled = true;
    };
  }, [hydrated]);

  // 2. Dès que la source est connue, l'interface est prête : les cotations arrivent en arrière-plan.
  useEffect(() => {
    if (!hydrated || providerKind === 'resolving') return;
    readyRef.current = true;
    setReady(true);
    if (providerKind !== 'live') return;
    const epoch = epochRef.current;
    const essentials = buildEssentials(dataRef.current);
    if (essentials.length > 0) void loadLiveIds(essentials, epoch);
  }, [providerKind, hydrated, loadLiveIds]);

  // 3. Rafraîchissement manuel / périodique.
  const refreshQuotes = useCallback(
    async (assetIds?: string[]) => {
      const kind = providerKindRef.current;
      if (kind !== 'live') {
        setNow(Date.now());
        return;
      }
      const ids = assetIds && assetIds.length > 0 ? assetIds : buildEssentials(dataRef.current);
      if (ids.length === 0) {
        setNow(Date.now());
        return;
      }
      await loadLiveIds(ids, epochRef.current);
    },
    [loadLiveIds],
  );

  // 4. Chargement à la demande (fiche actif, nouveau favori).
  const ensureQuotes = useCallback(
    async (rawIds: string[]) => {
      const ids = [...new Set(rawIds)].filter((id) => Boolean(getAsset(id)));
      if (ids.length === 0) return;
      if (providerKindRef.current !== 'live') return;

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
    [loadLiveIds],
  );

  const getHistory = useCallback(async (assetId: string, range: ChartRange): Promise<HistoryLoadResult> => {
    const asset = getAsset(assetId);
    if (!asset) return { ok: false, error: 'Actif introuvable dans le catalogue.' };
    const kind = providerKindRef.current;
    if (kind !== 'live') {
      return {
        ok: false,
        error: kind === 'resolving' ? 'Source de cotations en cours d’initialisation.' : 'Source de cotations indisponible.',
      };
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

  // 5. Rafraîchissement automatique (60 s) + événements système.
  useEffect(() => {
    if (!ready || providerKind === 'resolving') return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      void refreshQuotes();
    }, LIVE_REFRESH_MS);

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      setNow(Date.now());
      if (providerKindRef.current !== 'live') return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      void refreshQuotes();
    };
    const handleOnline = () => {
      void refreshQuotes();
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
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') setNow(Date.now());
    }, NOW_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  // 7. Charger les nouveaux favoris.
  const essentials = useMemo(() => buildEssentials(data), [data.favorites]);
  const essentialsKey = essentials.join(',');
  useEffect(() => {
    if (providerKind !== 'live' || !ready) return;
    if (essentials.length > 0) void ensureQuotes(essentials);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerKind, ready, essentialsKey]);

  const actionsValue = useMemo<MarketActionsValue>(
    () => ({ refreshQuotes, ensureQuotes, getHistory }),
    [refreshQuotes, ensureQuotes, getHistory],
  );

  const statusValue = useMemo<MarketStatusValue>(
    () => ({ ready, refreshing, providerKind, providerInfo, lastRefreshAt, fetchError }),
    [ready, refreshing, providerKind, providerInfo, lastRefreshAt, fetchError],
  );

  const quotesValue = useMemo<MarketQuotesValue>(
    () => ({ quotes, quoteErrors, loadingIds, now }),
    [quotes, quoteErrors, loadingIds, now],
  );

  return (
    <MarketActionsContext.Provider value={actionsValue}>
      <MarketStatusContext.Provider value={statusValue}>
        <MarketQuotesContext.Provider value={quotesValue}>{children}</MarketQuotesContext.Provider>
      </MarketStatusContext.Provider>
    </MarketActionsContext.Provider>
  );
}

export function useMarketActions(): MarketActionsValue {
  const context = useContext(MarketActionsContext);
  if (!context) throw new Error('useMarketActions doit être utilisé dans MarketDataProvider.');
  return context;
}

export function useMarketStatus(): MarketStatusValue {
  const context = useContext(MarketStatusContext);
  if (!context) throw new Error('useMarketStatus doit être utilisé dans MarketDataProvider.');
  return context;
}

export function useMarketQuotes(): MarketQuotesValue {
  const context = useContext(MarketQuotesContext);
  if (!context) throw new Error('useMarketQuotes doit être utilisé dans MarketDataProvider.');
  return context;
}

/** Vue combinée pour les écrans qui affichent prix et fraîcheur (accueil, marchés, fiche actif). */
export function useMarketData() {
  const actions = useMarketActions();
  const status = useMarketStatus();
  const quotes = useMarketQuotes();
  return useMemo(() => ({ ...actions, ...status, ...quotes }), [actions, status, quotes]);
}
