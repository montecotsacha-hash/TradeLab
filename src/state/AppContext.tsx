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
  AssetCategory,
  CoachMessage,
  JournalComment,
  JournalEntry,
  LearningGoalId,
  Position,
  SyncMeta,
  TradingLevel,
  UserSettings,
} from '../types';
import { ASSET_MAP, SUPPORTED_CURRENCIES } from '../data/assets';
import { parseDecimalInput, moneyString } from '../domain/decimal';
import { buildSnapshot, updatePositionLevels as updateLevelsDomain } from '../domain/trading';
import {
  applyTradeCommand,
  type TradeCommand,
  type TradeError,
  type TradeExecution,
} from '../domain/trading';
import { parseHexColor, DEFAULT_ACCENT } from '../theme/scheme';
import { createId } from '../utils/id';
import {
  clearAllLocalData,
  clearSyncBackups,
  getLatestSyncBackup,
  loadLocalState,
  requestPersistentStorage,
  saveAppData,
  saveSyncBackup,
  saveSyncMeta,
} from '../services/db';
import { createDefaultData, createDefaultSyncMeta } from './defaults';
import {
  getCurrentSession,
  isSupabaseConfigured,
  mapSupabaseError,
  onAuthChange,
  pullRemoteBackup,
  pushRemoteBackup,
  sendMagicLink,
  signOutSync,
} from '../services/supabaseSync';
import { validateBackupData } from '../services/exportImport';
import {
  createEmptyStreak,
  deriveStreakFromProgress,
  getEffectiveStreak,
  localDateKey,
  normalizeStreak,
  registerActivity,
  type StreakAttemptOutcome,
} from '../domain/streak';

export interface OnboardingInput {
  name: string;
  currency: string;
  interestedMarkets: AssetCategory[];
  level: TradingLevel;
  learningGoals: LearningGoalId[];
  initialCapital: string;
}

export interface JournalPatch {
  reasoning?: string;
  hypothesis?: string;
  objective?: string;
  risk?: string;
  learned?: string;
  confidence?: number | null;
  comments?: JournalComment[];
  screenshotDataUrl?: string | null;
  screenshotName?: string | null;
}

export interface NewCoachMessageInput {
  role: 'user' | 'assistant';
  content: string;
  followUps?: string[];
  terms?: string[];
  lessonId?: string | null;
  entryId?: string | null;
}

export type TradeActionResult = { ok: true; execution: TradeExecution } | { ok: false; error: TradeError };
export type LevelUpdateResult = { ok: true; position: Position } | { ok: false; error: TradeError };

export type SyncOutcomeStatus =
  | 'up-to-date'
  | 'pushed'
  | 'pulled'
  | 'conflict'
  | 'not-configured'
  | 'not-signed-in'
  | 'offline'
  | 'error';

export interface SyncOutcome {
  status: SyncOutcomeStatus;
  message?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
}

export interface AppActions {
  completeOnboarding: (input: OnboardingInput) => void;
  updateSettings: (patch: Partial<Omit<UserSettings, 'id' | 'createdAt' | 'updatedAt' | 'onboardingCompleted' | 'currency'>>) => void;
  changeCurrencyAndResetPortfolio: (currency: string) => boolean;
  resetPortfolio: () => void;
  resetAcademy: () => void;
  resetApp: () => Promise<void>;
  addFavorite: (assetId: string) => void;
  removeFavorite: (assetId: string) => void;
  toggleFavorite: (assetId: string) => boolean;
  applyTrade: (command: TradeCommand) => TradeActionResult;
  updatePositionLevels: (
    positionId: string,
    levels: { stopLoss: string | null; takeProfit: string | null },
    referencePrice: string | null,
  ) => LevelUpdateResult;
  recordSnapshot: (totalValue: string, cash: string, positionsValue: string, note?: string) => void;
  touchLesson: (lessonId: string) => void;
  recordQuizAttempt: (lessonId: string, score: number, passed: boolean) => StreakAttemptOutcome;
  saveJournalEntry: (transactionId: string, patch: JournalPatch) => JournalEntry | null;
  clearJournalAnnotations: (transactionId: string) => void;
  appendCoachMessage: (input: NewCoachMessageInput) => CoachMessage;
  clearCoachHistory: () => void;
  importBackupData: (data: AppData) => void;
}

interface AppContextValue {
  hydrated: boolean;
  bootError: string | null;
  retryHydrate: () => void;
  storageWarning: string | null;
  data: AppData;
  sync: SyncMeta;
  actions: AppActions;
  syncConfigured: boolean;
  authEmail: string | null;
  authUserId: string | null;
  syncBusy: boolean;
  sendMagicLinkEmail: (email: string) => Promise<{ ok: boolean; message: string }>;
  signOutSyncAccount: () => Promise<void>;
  syncNow: (mode?: 'auto' | 'push' | 'pull') => Promise<SyncOutcome>;
  restoreSyncBackup: () => Promise<{ ok: boolean; message: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

function cleanText(value: string | undefined, maxLength = 4000): string {
  return (value ?? '').trim().slice(0, maxLength);
}

function cleanConfidence(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (!Number.isInteger(value) || value < 1 || value > 5) return null;
  return value;
}

function cleanScreenshot(dataUrl: string | null | undefined): string | null {
  if (!dataUrl) return null;
  if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/') && dataUrl.length <= 6_000_000) {
    return dataUrl;
  }
  return null;
}

function cleanComments(comments: JournalComment[] | undefined, fallback: JournalComment[], nowIso: string): JournalComment[] {
  const source = comments ?? fallback;
  return source
    .map((comment) => ({
      id: comment.id || createId('comment'),
      text: cleanText(comment.text, 2000),
      createdAt: comment.createdAt || nowIso,
    }))
    .filter((comment) => comment.text.length > 0);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [data, setData] = useState<AppData>(() => createDefaultData(new Date().toISOString()));
  const [sync, setSync] = useState<SyncMeta>(() => createDefaultSyncMeta());

  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);

  const dataRef = useRef(data);
  const syncRef = useRef(sync);
  const hydratedRef = useRef(false);

  const commitData = useCallback((next: AppData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  const commitSync = useCallback((next: SyncMeta) => {
    syncRef.current = next;
    setSync(next);
    saveSyncMeta(next).catch(() => {
      setStorageWarning("Les préférences de synchronisation n'ont pas pu être enregistrées localement.");
    });
  }, []);

  const commitMutation = useCallback(
    (build: (current: AppData, nowIso: string) => AppData): AppData => {
      const nowIso = new Date().toISOString();
      const built = build(dataRef.current, nowIso);
      const next = { ...built, contentUpdatedAt: nowIso };
      commitData(next);
      return next;
    },
    [commitData],
  );

  const hydrate = useCallback(async () => {
    setBootError(null);
    try {
      const loaded = await loadLocalState();
      const nowIso = new Date().toISOString();
      let nextData = loaded.data ?? createDefaultData(nowIso);
      // Migration douce : l'ancien accent par défaut (bleu-gris) devient le violet Material You.
      if (nextData.settings.accentColor.toUpperCase() === '#586A82') {
        nextData = { ...nextData, settings: { ...nextData.settings, accentColor: DEFAULT_ACCENT } };
      }
      // Migration douce : une sauvegarde sans série reconstruit la série depuis les leçons terminées.
      nextData = {
        ...nextData,
        streak: nextData.streak ? normalizeStreak(nextData.streak) : deriveStreakFromProgress(nextData.lessonProgress),
      };
      dataRef.current = nextData;
      setData(nextData);
      syncRef.current = loaded.sync;
      setSync(loaded.sync);
      hydratedRef.current = true;
      setHydrated(true);
    } catch {
      setBootError(
        "Impossible de charger les données locales (IndexedDB). Vérifiez que le stockage du navigateur n'est pas bloqué, puis réessayez.",
      );
    }
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Persistance locale de toutes les entités (léger debounce pour regrouper les écritures).
  useEffect(() => {
    if (!hydrated) return;
    const snapshot = data;
    const timer = window.setTimeout(() => {
      saveAppData(snapshot)
        .then(() => setStorageWarning(null))
        .catch(() => {
          setStorageWarning(
            "Les modifications n'ont pas pu être enregistrées sur cet appareil. Exportez vos données depuis les paramètres.",
          );
        });
    }, 90);
    return () => window.clearTimeout(timer);
  }, [data, hydrated]);

  // Session Supabase facultative.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    getCurrentSession()
      .then((session) => {
        if (!active) return;
        setAuthEmail(session?.email ?? null);
        setAuthUserId(session?.userId ?? null);
      })
      .catch(() => undefined);
    const unsubscribe = onAuthChange((session) => {
      setAuthEmail(session?.email ?? null);
      setAuthUserId(session?.userId ?? null);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // ── Onboarding & paramètres ───────────────────────────────────────────────

  const completeOnboarding = useCallback(
    (input: OnboardingInput) => {
      if (!hydratedRef.current) return;
      const nowIso = new Date().toISOString();
      const currency = (SUPPORTED_CURRENCIES as readonly string[]).includes(input.currency) ? input.currency : 'EUR';
      const parsedCapital = parseDecimalInput(input.initialCapital);
      const safeCapital =
        parsedCapital && parsedCapital.isFinite() && parsedCapital.gte(100) && parsedCapital.lte(10_000_000)
          ? moneyString(parsedCapital)
          : moneyString(10000);
      const current = dataRef.current;
      const settings: UserSettings = {
        ...current.settings,
        name: input.name.trim().slice(0, 60),
        currency,
        interestedMarkets: input.interestedMarkets,
        level: input.level,
        learningGoals: input.learningGoals,
        onboardingCompleted: true,
        disclaimerAcknowledgedAt: nowIso,
        updatedAt: nowIso,
      };
      const portfolio = {
        id: 'current' as const,
        initialCapital: safeCapital,
        cash: safeCapital,
        currency,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      const snapshot = buildSnapshot(createId('snap'), nowIso, safeCapital, safeCapital, '0.00', 'Capital initial');
      commitData({
        ...current,
        settings,
        portfolio,
        positions: [],
        transactions: [],
        journal: [],
        snapshots: [snapshot],
        contentUpdatedAt: nowIso,
      });
      void requestPersistentStorage();
    },
    [commitData],
  );

  const updateSettings = useCallback<AppActions['updateSettings']>(
    (patch) => {
      commitMutation((current, nowIso) => {
        const next: UserSettings = { ...current.settings, updatedAt: nowIso };
        if (patch.name !== undefined) next.name = String(patch.name).trim().slice(0, 60);
        if (patch.theme !== undefined && ['system', 'light', 'dark'].includes(patch.theme)) next.theme = patch.theme;
        if (patch.accentColor !== undefined) next.accentColor = parseHexColor(patch.accentColor) ?? DEFAULT_ACCENT;
        if (patch.motion !== undefined && ['system', 'reduced', 'full'].includes(patch.motion)) next.motion = patch.motion;
        if (patch.hapticsEnabled !== undefined) next.hapticsEnabled = Boolean(patch.hapticsEnabled);
        if (patch.level !== undefined && ['beginner', 'intermediate', 'advanced'].includes(patch.level)) next.level = patch.level;
        if (patch.interestedMarkets !== undefined) next.interestedMarkets = [...new Set(patch.interestedMarkets)];
        if (patch.learningGoals !== undefined) next.learningGoals = [...new Set(patch.learningGoals)];
        if (patch.marketDataMode !== undefined && ['auto', 'demo'].includes(patch.marketDataMode)) {
          next.marketDataMode = patch.marketDataMode;
        }
        if (patch.notificationsLastReadAt !== undefined) next.notificationsLastReadAt = patch.notificationsLastReadAt;
        return { ...current, settings: next };
      });
    },
    [commitMutation],
  );

  const changeCurrencyAndResetPortfolio = useCallback(
    (currency: string): boolean => {
      if (!(SUPPORTED_CURRENCIES as readonly string[]).includes(currency)) return false;
      if (dataRef.current.portfolio.currency === currency) return false;
      commitMutation((current, nowIso) => {
        const initialCapital = current.portfolio.initialCapital;
        const portfolio = {
          id: 'current' as const,
          initialCapital,
          cash: initialCapital,
          currency,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        return {
          ...current,
          settings: { ...current.settings, currency, updatedAt: nowIso },
          portfolio,
          positions: [],
          transactions: [],
          journal: [],
          snapshots: [buildSnapshot(createId('snap'), nowIso, initialCapital, initialCapital, '0.00', 'Capital initial')],
        };
      });
      return true;
    },
    [commitMutation],
  );

  const resetPortfolio = useCallback(() => {
    commitMutation((current, nowIso) => {
      const capital = current.portfolio.initialCapital;
      const portfolio = {
        id: 'current' as const,
        initialCapital: capital,
        cash: capital,
        currency: current.portfolio.currency,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      return {
        ...current,
        portfolio,
        positions: [],
        transactions: [],
        journal: [],
        snapshots: [buildSnapshot(createId('snap'), nowIso, capital, capital, '0.00', 'Capital initial')],
      };
    });
  }, [commitMutation]);

  const resetAcademy = useCallback(() => {
    commitMutation((current) => ({ ...current, lessonProgress: {}, streak: createEmptyStreak() }));
  }, [commitMutation]);

  const resetApp = useCallback(async () => {
    try {
      await clearAllLocalData();
    } catch {
      // Même si le nettoyage échoue, l'état mémoire est réinitialisé et réécrit ensuite.
    }
    try {
      await clearSyncBackups();
    } catch {
      // Facultatif.
    }
    const nowIso = new Date().toISOString();
    const freshSync = createDefaultSyncMeta();
    syncRef.current = freshSync;
    setSync(freshSync);
    void saveSyncMeta(freshSync).catch(() => undefined);
    commitData(createDefaultData(nowIso));
    setStorageWarning(null);
  }, [commitData]);

  // ── Favoris ────────────────────────────────────────────────────────────────

  const addFavorite = useCallback(
    (assetId: string) => {
      if (!ASSET_MAP[assetId]) return;
      commitMutation((current, nowIso) => {
        if (current.favorites.includes(assetId)) return current;
        current = { ...current, favorites: [...current.favorites, assetId] };
        return { ...current, settings: { ...current.settings, updatedAt: nowIso } };
      });
    },
    [commitMutation],
  );

  const removeFavorite = useCallback(
    (assetId: string) => {
      commitMutation((current) => {
        if (!current.favorites.includes(assetId)) return current;
        return { ...current, favorites: current.favorites.filter((id) => id !== assetId) };
      });
    },
    [commitMutation],
  );

  const toggleFavorite = useCallback(
    (assetId: string): boolean => {
      if (!ASSET_MAP[assetId]) return false;
      const exists = dataRef.current.favorites.includes(assetId);
      if (exists) removeFavorite(assetId);
      else addFavorite(assetId);
      return !exists;
    },
    [addFavorite, removeFavorite],
  );

  // ── Simulateur ─────────────────────────────────────────────────────────────

  const applyTrade = useCallback(
    (command: TradeCommand): TradeActionResult => {
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const result = applyTradeCommand(dataRef.current, command, {
        nowIso,
        nowMs,
        txId: createId('tx'),
        journalId: createId('journal'),
        positionId: createId('pos'),
      });
      if (!result.ok) return { ok: false, error: result.error };
      commitData(result.data);
      return { ok: true, execution: result.execution };
    },
    [commitData],
  );

  const updatePositionLevels = useCallback<AppActions['updatePositionLevels']>(
    (positionId, levels, referencePrice) => {
      const nowIso = new Date().toISOString();
      const result = updateLevelsDomain(dataRef.current, positionId, levels, referencePrice, nowIso);
      if (!result.ok) return { ok: false, error: result.error };
      commitData(result.data);
      return { ok: true, position: result.position };
    },
    [commitData],
  );

  const recordSnapshot = useCallback(
    (totalValue: string, cash: string, positionsValue: string, note?: string) => {
      commitMutation((current, nowIso) => {
        const snapshot = buildSnapshot(createId('snap'), nowIso, totalValue, cash, positionsValue, note);
        const snapshots = [...current.snapshots, snapshot];
        if (snapshots.length > 5000) snapshots.splice(0, snapshots.length - 5000);
        return { ...current, snapshots };
      });
    },
    [commitMutation],
  );

  // ── Journal ────────────────────────────────────────────────────────────────

  const saveJournalEntry = useCallback<AppActions['saveJournalEntry']>(
    (transactionId, patch) => {
      let saved: JournalEntry | null = null;
      commitMutation((current, nowIso) => {
        const existing = current.journal.find((entry) => entry.transactionId === transactionId);
        const base: JournalEntry =
          existing ?? {
            id: createId('journal'),
            transactionId,
            reasoning: '',
            hypothesis: '',
            objective: '',
            risk: '',
            confidence: null,
            learned: '',
            comments: [],
            screenshotDataUrl: null,
            screenshotName: null,
            createdAt: nowIso,
            updatedAt: nowIso,
          };

        const screenshot =
          patch.screenshotDataUrl === undefined
            ? base.screenshotDataUrl
            : cleanScreenshot(patch.screenshotDataUrl);
        const screenshotName =
          patch.screenshotDataUrl === undefined
            ? base.screenshotName
            : screenshot
              ? cleanText(patch.screenshotName ?? 'Capture d’écran', 200)
              : null;

        const next: JournalEntry = {
          ...base,
          reasoning: patch.reasoning === undefined ? base.reasoning : cleanText(patch.reasoning),
          hypothesis: patch.hypothesis === undefined ? base.hypothesis : cleanText(patch.hypothesis),
          objective: patch.objective === undefined ? base.objective : cleanText(patch.objective),
          risk: patch.risk === undefined ? base.risk : cleanText(patch.risk),
          learned: patch.learned === undefined ? base.learned : cleanText(patch.learned),
          confidence: patch.confidence === undefined ? base.confidence : cleanConfidence(patch.confidence),
          comments: cleanComments(patch.comments, base.comments, nowIso),
          screenshotDataUrl: screenshot,
          screenshotName,
          updatedAt: nowIso,
        };
        saved = next;
        const journal = existing
          ? current.journal.map((entry) => (entry.transactionId === transactionId ? next : entry))
          : [next, ...current.journal];
        return { ...current, journal };
      });
      return saved;
    },
    [commitMutation],
  );

  const clearJournalAnnotations = useCallback(
    (transactionId: string) => {
      commitMutation((current, nowIso) => {
        const existing = current.journal.find((entry) => entry.transactionId === transactionId);
        if (!existing) return current;
        const cleared: JournalEntry = {
          ...existing,
          reasoning: '',
          hypothesis: '',
          objective: '',
          risk: '',
          confidence: null,
          learned: '',
          comments: [],
          screenshotDataUrl: null,
          screenshotName: null,
          updatedAt: nowIso,
        };
        return {
          ...current,
          journal: current.journal.map((entry) => (entry.transactionId === transactionId ? cleared : entry)),
        };
      });
    },
    [commitMutation],
  );

  // ── Academy ────────────────────────────────────────────────────────────────

  const touchLesson = useCallback(
    (lessonId: string) => {
      if (dataRef.current.lessonProgress[lessonId]) return;
      commitMutation((current, nowIso) => ({
        ...current,
        lessonProgress: {
          ...current.lessonProgress,
          [lessonId]: {
            id: lessonId,
            lessonId,
            completed: false,
            progress: 20,
            score: null,
            attempts: 0,
            completedAt: null,
            updatedAt: nowIso,
          },
        },
      }));
    },
    [commitMutation],
  );

  const recordQuizAttempt = useCallback(
    (lessonId: string, score: number, passed: boolean): StreakAttemptOutcome => {
      let outcome: StreakAttemptOutcome = { current: 0, increased: false, firstToday: false };
      commitMutation((current, nowIso) => {
        const existing = current.lessonProgress[lessonId];
        const cleanScore = Math.max(0, Math.min(100, Math.round(score)));
        const completed = Boolean(existing?.completed) || passed;
        const next = {
          id: lessonId,
          lessonId,
          completed,
          progress: completed ? 100 : Math.max(existing?.progress ?? 0, 50),
          score: passed ? Math.max(existing?.score ?? 0, cleanScore) : (existing?.score ?? null),
          attempts: (existing?.attempts ?? 0) + 1,
          completedAt: existing?.completedAt ?? (passed ? nowIso : null),
          updatedAt: nowIso,
        };
        // Seule une leçon validée entretient la série ; un échec ne la casse pas.
        const now = new Date(nowIso);
        const today = localDateKey(now);
        const before = normalizeStreak(current.streak);
        const effectiveBefore = getEffectiveStreak(before, now);
        const nextStreak = passed ? registerActivity(before, now) : before;
        const effectiveAfter = getEffectiveStreak(nextStreak, now);
        const firstToday = passed && before.lastActiveDate !== today;
        outcome = {
          current: effectiveAfter,
          increased: passed && effectiveAfter > effectiveBefore,
          firstToday,
        };
        return {
          ...current,
          lessonProgress: { ...current.lessonProgress, [lessonId]: next },
          streak: nextStreak,
        };
      });
      return outcome;
    },
    [commitMutation],
  );

  // ── TradeCoach ─────────────────────────────────────────────────────────────

  const appendCoachMessage = useCallback<AppActions['appendCoachMessage']>(
    (input) => {
      const nowIso = new Date().toISOString();
      const message: CoachMessage = {
        id: createId('coach'),
        role: input.role,
        content: cleanText(input.content, 12000),
        createdAt: nowIso,
        ...(input.followUps && input.followUps.length > 0 ? { followUps: input.followUps.slice(0, 5) } : {}),
        ...(input.terms && input.terms.length > 0 ? { terms: input.terms.slice(0, 8) } : {}),
        lessonId: input.lessonId ?? null,
        entryId: input.entryId ?? null,
      };
      commitMutation((current) => ({ ...current, coachMessages: [...current.coachMessages, message] }));
      return message;
    },
    [commitMutation],
  );

  const clearCoachHistory = useCallback(() => {
    commitMutation((current) => ({ ...current, coachMessages: [] }));
  }, [commitMutation]);

  // ── Import ─────────────────────────────────────────────────────────────────

  const importBackupData = useCallback(
    (imported: AppData) => {
      const nowIso = new Date().toISOString();
      commitData({ ...imported, contentUpdatedAt: nowIso });
      commitSync(createDefaultSyncMeta());
    },
    [commitData, commitSync],
  );

  // ── Synchronisation facultative ────────────────────────────────────────────

  const syncNow = useCallback(
    async (mode: 'auto' | 'push' | 'pull' = 'auto'): Promise<SyncOutcome> => {
      const failSync = async (message: string): Promise<SyncOutcome> => {
        commitSync({ ...syncRef.current, lastSyncError: message });
        return { status: 'error', message };
      };

      if (!isSupabaseConfigured) {
        return {
          status: 'not-configured',
          message: 'La synchronisation cloud est facultative et non configurée dans cette version. Vos données restent locales.',
        };
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        const message = 'Vous êtes hors ligne. La synchronisation attendra une connexion ; vos données locales restent disponibles.';
        commitSync({ ...syncRef.current, lastSyncError: message });
        return { status: 'offline', message };
      }

      setSyncBusy(true);
      try {
        const session = await getCurrentSession();
        if (!session) {
          return { status: 'not-signed-in', message: 'Connectez-vous pour synchroniser vos données.' };
        }

        const remoteResult = await pullRemoteBackup();
        if (!remoteResult.ok) return await failSync(remoteResult.error);
        const remote = remoteResult.row;

        const localData = dataRef.current;
        const localUpdated = localData.contentUpdatedAt;
        const lastSyncAt = syncRef.current.lastSyncAt;
        const nowIso = new Date().toISOString();

        const finishPush = async (): Promise<SyncOutcome> => {
          const pushed = await pushRemoteBackup(localData, localUpdated);
          if (!pushed.ok) return await failSync(pushed.error);
          commitSync({
            ...syncRef.current,
            lastSyncAt: nowIso,
            lastSyncError: null,
            lastRemoteUpdatedAt: localUpdated,
          });
          return {
            status: 'pushed',
            message: 'Votre sauvegarde locale a été envoyée.',
            localUpdatedAt: localUpdated,
            remoteUpdatedAt: localUpdated,
          };
        };

        const pullAndApply = async (remoteUpdatedAt: string, saveBackup: boolean): Promise<SyncOutcome> => {
          if (!remote) return await failSync('Aucune sauvegarde distante n’existe pour ce compte.');
          const validated = validateBackupData(remote.data);
          if (!validated.ok) {
            return await failSync(`La sauvegarde distante est invalide : ${validated.error}`);
          }
          const remoteData: AppData = { ...validated.data, contentUpdatedAt: remoteUpdatedAt };

          if (saveBackup) {
            try {
              await saveSyncBackup({
                id: createId('backup'),
                savedAt: nowIso,
                localUpdatedAt: localUpdated,
                remoteUpdatedAt,
                data: localData,
              });
            } catch {
              return await failSync(
                'Impossible de conserver une copie locale de sécurité avant d’appliquer la version distante. Synchronisation annulée.',
              );
            }
          }

          commitData(remoteData);
          commitSync({
            ...syncRef.current,
            lastSyncAt: nowIso,
            lastSyncError: null,
            lastRemoteUpdatedAt: remoteUpdatedAt,
            conflictBackup: saveBackup
              ? { savedAt: nowIso, localUpdatedAt: localUpdated, remoteUpdatedAt }
              : syncRef.current.conflictBackup,
          });
          return {
            status: 'pulled',
            message: saveBackup
              ? 'Version distante appliquée. Une copie locale de sécurité a été conservée.'
              : 'Sauvegarde distante récupérée.',
            localUpdatedAt: localUpdated,
            remoteUpdatedAt,
          };
        };

        if (mode === 'push') return await finishPush();
        if (mode === 'pull') {
          if (!remote) return await failSync('Aucune sauvegarde distante n’existe encore pour ce compte.');
          return await pullAndApply(remote.updatedAt, true);
        }

        if (!remote) return await finishPush();

        const remoteUpdated = remote.updatedAt;
        // Les dates distantes (Postgres, « +00:00 », microsecondes) et locales (ISO, millisecondes)
        // sont comparées en millisecondes pour éviter de faux conflits de synchronisation.
        const toMs = (value: string | null | undefined): number => {
          if (!value) return Number.NaN;
          const parsed = Date.parse(value);
          return Number.isFinite(parsed) ? parsed : Number.NaN;
        };
        const sameInstant = (a: string, b: string): boolean => {
          const aMs = toMs(a);
          const bMs = toMs(b);
          if (!Number.isFinite(aMs) || !Number.isFinite(bMs)) return a === b;
          return Math.abs(aMs - bMs) < 2;
        };
        const isLater = (a: string, b: string): boolean => {
          const aMs = toMs(a);
          const bMs = toMs(b);
          if (!Number.isFinite(aMs) || !Number.isFinite(bMs)) return a > b;
          return aMs > bMs;
        };

        if (sameInstant(remoteUpdated, localUpdated)) {
          commitSync({
            ...syncRef.current,
            lastSyncAt: nowIso,
            lastSyncError: null,
            lastRemoteUpdatedAt: remoteUpdated,
          });
          return {
            status: 'up-to-date',
            message: 'Vos données sont déjà à jour.',
            localUpdatedAt: localUpdated,
            remoteUpdatedAt: remoteUpdated,
          };
        }

        const localChanged = lastSyncAt === null ? true : isLater(localUpdated, lastSyncAt);
        const remoteChanged = lastSyncAt === null ? true : isLater(remoteUpdated, lastSyncAt);

        if (localChanged && !remoteChanged) return await finishPush();
        if (!localChanged && remoteChanged) return await pullAndApply(remoteUpdated, false);

        return {
          status: 'conflict',
          message:
            'La sauvegarde locale et la sauvegarde distante ont toutes deux changé. Choisissez la version à conserver : aucune donnée locale n’est supprimée sans votre accord.',
          localUpdatedAt: localUpdated,
          remoteUpdatedAt: remoteUpdated,
        };
      } catch (error) {
        return await failSync(mapSupabaseError(error));
      } finally {
        setSyncBusy(false);
      }
    },
    [commitData, commitSync],
  );

  const restoreSyncBackup = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    try {
      const backup = await getLatestSyncBackup();
      if (!backup) {
        return { ok: false, message: 'Aucune copie locale de sécurité n’est disponible sur cet appareil.' };
      }
      const validated = validateBackupData(backup.data);
      if (!validated.ok) {
        return { ok: false, message: 'La copie locale de sécurité est illisible.' };
      }
      commitData({ ...validated.data, contentUpdatedAt: backup.localUpdatedAt });
      commitSync({ ...syncRef.current, lastSyncError: null, conflictBackup: null });
      return { ok: true, message: 'Copie locale de sécurité restaurée. Synchronisez pour l’envoyer si nécessaire.' };
    } catch {
      return { ok: false, message: 'Impossible de restaurer la copie locale de sécurité.' };
    }
  }, [commitData, commitSync]);

  const sendMagicLinkEmail = useCallback(async (email: string) => {
    return sendMagicLink(email);
  }, []);

  const signOutSyncAccount = useCallback(async () => {
    await signOutSync();
    setAuthEmail(null);
    setAuthUserId(null);
  }, []);

  const actions = useMemo<AppActions>(
    () => ({
      completeOnboarding,
      updateSettings,
      changeCurrencyAndResetPortfolio,
      resetPortfolio,
      resetAcademy,
      resetApp,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      applyTrade,
      updatePositionLevels,
      recordSnapshot,
      touchLesson,
      recordQuizAttempt,
      saveJournalEntry,
      clearJournalAnnotations,
      appendCoachMessage,
      clearCoachHistory,
      importBackupData,
    }),
    [
      completeOnboarding,
      updateSettings,
      changeCurrencyAndResetPortfolio,
      resetPortfolio,
      resetAcademy,
      resetApp,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      applyTrade,
      updatePositionLevels,
      recordSnapshot,
      touchLesson,
      recordQuizAttempt,
      saveJournalEntry,
      clearJournalAnnotations,
      appendCoachMessage,
      clearCoachHistory,
      importBackupData,
    ],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      bootError,
      retryHydrate: () => void hydrate(),
      storageWarning,
      data,
      sync,
      actions,
      syncConfigured: isSupabaseConfigured,
      authEmail,
      authUserId,
      syncBusy,
      sendMagicLinkEmail,
      signOutSyncAccount,
      syncNow,
      restoreSyncBackup,
    }),
    [
      hydrated,
      bootError,
      hydrate,
      storageWarning,
      data,
      sync,
      actions,
      authEmail,
      authUserId,
      syncBusy,
      sendMagicLinkEmail,
      signOutSyncAccount,
      syncNow,
      restoreSyncBackup,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp doit être utilisé dans AppProvider.');
  return context;
}

