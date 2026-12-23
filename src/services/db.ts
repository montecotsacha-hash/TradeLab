import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AppData,
  CoachMessage,
  FavoriteRecord,
  JournalEntry,
  LessonProgress,
  Portfolio,
  PortfolioSnapshot,
  Position,
  StreakState,
  SyncMeta,
  Transaction,
  UserSettings,
} from '../types';
import { createDefaultPortfolio, createDefaultSyncMeta, createDefaultSettings } from '../state/defaults';
import { deriveStreakFromProgress, normalizeStreak } from '../domain/streak';

const DB_NAME = 'tradelab';
// v2 : ajout du magasin « streak » (série d'apprentissage).
const DB_VERSION = 2;

interface AppMetaRecord {
  id: 'app';
  contentUpdatedAt: string;
}

export interface SyncBackupRecord {
  id: string;
  savedAt: string;
  localUpdatedAt: string;
  remoteUpdatedAt: string;
  data: AppData;
}

interface TradeLabDB extends DBSchema {
  settings: { key: string; value: UserSettings };
  portfolio: { key: string; value: Portfolio };
  positions: { key: string; value: Position };
  transactions: { key: string; value: Transaction };
  journal: { key: string; value: JournalEntry };
  lessonProgress: { key: string; value: LessonProgress };
  streak: { key: string; value: StreakState & { id: 'streak' } };
  favorites: { key: string; value: FavoriteRecord };
  coach: { key: string; value: CoachMessage };
  snapshots: { key: string; value: PortfolioSnapshot };
  meta: { key: string; value: AppMetaRecord };
  sync: { key: string; value: SyncMeta };
  syncBackups: { key: string; value: SyncBackupRecord };
}

type StoreName =
  | 'settings'
  | 'portfolio'
  | 'positions'
  | 'transactions'
  | 'journal'
  | 'lessonProgress'
  | 'streak'
  | 'favorites'
  | 'coach'
  | 'snapshots'
  | 'meta'
  | 'sync'
  | 'syncBackups';

const ALL_STORES: StoreName[] = [
  'settings',
  'portfolio',
  'positions',
  'transactions',
  'journal',
  'lessonProgress',
  'streak',
  'favorites',
  'coach',
  'snapshots',
  'meta',
  'sync',
  'syncBackups',
];

const DATA_STORES: StoreName[] = [
  'settings',
  'portfolio',
  'positions',
  'transactions',
  'journal',
  'lessonProgress',
  'streak',
  'favorites',
  'coach',
  'snapshots',
  'meta',
];

let dbPromise: Promise<IDBPDatabase<TradeLabDB>> | null = null;

function getDb(): Promise<IDBPDatabase<TradeLabDB>> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error("IndexedDB n'est pas disponible dans cet environnement."));
  }
  if (!dbPromise) {
    dbPromise = openDB<TradeLabDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        for (const store of ALL_STORES) {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: 'id' });
          }
        }
      },
      blocked() {
        console.warn('TradeLab : une autre instance utilise la base locale.');
      },
      terminated() {
        dbPromise = null;
      },
    }).catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

export interface LoadedLocalState {
  data: AppData | null;
  sync: SyncMeta;
}

/** Charge toutes les entités locales. Retourne data=null si aucune donnée n'existe encore. */
export async function loadLocalState(): Promise<LoadedLocalState> {
  const db = await getDb();
  const loadStores: StoreName[] = [...DATA_STORES, 'sync'];
  const tx = db.transaction(loadStores, 'readonly');
  const settingsP = tx.objectStore('settings').get('user');
  const portfolioP = tx.objectStore('portfolio').get('current');
  const positionsP = tx.objectStore('positions').getAll();
  const transactionsP = tx.objectStore('transactions').getAll();
  const journalP = tx.objectStore('journal').getAll();
  const lessonsP = tx.objectStore('lessonProgress').getAll();
  const streakP = tx.objectStore('streak').get('streak');
  const favoritesP = tx.objectStore('favorites').getAll();
  const coachP = tx.objectStore('coach').getAll();
  const snapshotsP = tx.objectStore('snapshots').getAll();
  const metaP = tx.objectStore('meta').get('app');
  const syncP = tx.objectStore('sync').get('sync');

  const [
    settingsRecord,
    portfolioRecord,
    positionRecords,
    transactionRecords,
    journalRecords,
    lessonRecords,
    streakRecord,
    favoriteRecords,
    coachRecords,
    snapshotRecords,
    metaRecord,
    syncRecord,
  ] = await Promise.all([
    settingsP,
    portfolioP,
    positionsP,
    transactionsP,
    journalP,
    lessonsP,
    streakP,
    favoritesP,
    coachP,
    snapshotsP,
    metaP,
    syncP,
  ]);
  await tx.done;

  const sync: SyncMeta = syncRecord ?? createDefaultSyncMeta();

  if (!settingsRecord) {
    return { data: null, sync };
  }

  const nowIso = new Date().toISOString();
  const settings: UserSettings = {
    ...createDefaultSettings(nowIso),
    ...settingsRecord,
  };
  const portfolio: Portfolio = portfolioRecord ?? createDefaultPortfolio(settings.currency, nowIso);

  const lessonProgress: Record<string, LessonProgress> = {};
  for (const record of lessonRecords) {
    lessonProgress[record.lessonId] = record;
  }

  const favorites = [...favoriteRecords]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.addedAt.localeCompare(b.addedAt))
    .map((record) => record.id);

  const transactions = [...transactionRecords].sort((a, b) => b.date.localeCompare(a.date));
  const snapshots = [...snapshotRecords].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const data: AppData = {
    settings,
    portfolio,
    positions: positionRecords,
    transactions,
    journal: journalRecords,
    lessonProgress,
    // Migration douce : les bases v1 n'ont pas de série, on la reconstruit depuis les leçons terminées.
    streak: streakRecord ? normalizeStreak(streakRecord) : deriveStreakFromProgress(lessonProgress),
    favorites,
    coachMessages: [...coachRecords].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    snapshots,
    contentUpdatedAt: metaRecord?.contentUpdatedAt ?? settings.updatedAt ?? nowIso,
  };

  return { data, sync };
}

/** Remplace atomiquement le contenu des magasins de données par l'état fourni. */
export async function saveAppData(data: AppData): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(DATA_STORES, 'readwrite');
  const nowIso = new Date().toISOString();

  await Promise.all(DATA_STORES.map((store) => tx.objectStore(store).clear()));

  const writes: Promise<unknown>[] = [
    tx.objectStore('settings').put(data.settings),
    tx.objectStore('portfolio').put(data.portfolio),
    tx.objectStore('meta').put({ id: 'app', contentUpdatedAt: data.contentUpdatedAt }),
    ...data.positions.map((item) => tx.objectStore('positions').put(item)),
    ...data.transactions.map((item) => tx.objectStore('transactions').put(item)),
    ...data.journal.map((item) => tx.objectStore('journal').put(item)),
    ...Object.values(data.lessonProgress).map((item) => tx.objectStore('lessonProgress').put(item)),
    tx.objectStore('streak').put({ id: 'streak', ...data.streak }),
    ...data.favorites.map((assetId, index) =>
      tx.objectStore('favorites').put({ id: assetId, addedAt: nowIso, order: index }),
    ),
    ...data.coachMessages.map((item) => tx.objectStore('coach').put(item)),
    ...data.snapshots.map((item) => tx.objectStore('snapshots').put(item)),
  ];
  await Promise.all(writes);
  await tx.done;
}

export async function saveSyncMeta(sync: SyncMeta): Promise<void> {
  const db = await getDb();
  await db.put('sync', sync);
}

export async function saveSyncBackup(record: SyncBackupRecord): Promise<void> {
  const db = await getDb();
  await db.put('syncBackups', record);
}

export async function getLatestSyncBackup(): Promise<SyncBackupRecord | null> {
  const db = await getDb();
  const all = await db.getAll('syncBackups');
  if (all.length === 0) return null;
  return all.sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0];
}

export async function clearSyncBackups(): Promise<void> {
  const db = await getDb();
  await db.clear('syncBackups');
}

/** Efface toutes les données locales (réinitialisation complète). */
export async function clearAllLocalData(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(ALL_STORES, 'readwrite');
  await Promise.all(ALL_STORES.map((store) => tx.objectStore(store).clear()));
  await tx.done;
}

/** Demande au navigateur de conserver les données locales (si l'API existe). */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      return await navigator.storage.persist();
    }
  } catch {
    // Facultatif : ne bloque jamais l'application.
  }
  return false;
}
