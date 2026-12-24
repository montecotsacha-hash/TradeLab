import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AppData,
  CoachMessage,
  FavoriteRecord,
  LessonProgress,
  StreakState,
  SyncMeta,
  UserSettings,
} from '../types';
import { createDefaultSyncMeta } from '../state/defaults';
import { sanitizeStoredData } from './exportImport';

const DB_NAME = 'tradelab';
// v2 : ajout du magasin « streak » (série d'apprentissage).
// v3 : suppression des magasins du simulateur (portefeuille, positions, transactions, journal, relevés).
const DB_VERSION = 3;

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
  lessonProgress: { key: string; value: LessonProgress };
  streak: { key: string; value: StreakState & { id: 'streak' } };
  favorites: { key: string; value: FavoriteRecord };
  coach: { key: string; value: CoachMessage };
  meta: { key: string; value: AppMetaRecord };
  sync: { key: string; value: SyncMeta };
  syncBackups: { key: string; value: SyncBackupRecord };
}

type StoreName =
  | 'settings'
  | 'lessonProgress'
  | 'streak'
  | 'favorites'
  | 'coach'
  | 'meta'
  | 'sync'
  | 'syncBackups';

const ALL_STORES: StoreName[] = [
  'settings',
  'lessonProgress',
  'streak',
  'favorites',
  'coach',
  'meta',
  'sync',
  'syncBackups',
];

const DATA_STORES: StoreName[] = [
  'settings',
  'lessonProgress',
  'streak',
  'favorites',
  'coach',
  'meta',
];

const LEGACY_SIMULATION_STORES = ['portfolio', 'positions', 'transactions', 'journal', 'snapshots'];

let dbPromise: Promise<IDBPDatabase<TradeLabDB>> | null = null;

function getDb(): Promise<IDBPDatabase<TradeLabDB>> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error("IndexedDB n'est pas disponible dans cet environnement."));
  }
  if (!dbPromise) {
    dbPromise = openDB<TradeLabDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        for (const store of LEGACY_SIMULATION_STORES) {
          if (db.objectStoreNames.contains(store as StoreName)) db.deleteObjectStore(store as StoreName);
        }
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

/** Réécrit les copies de sécurité héritées sans les champs du simulateur ni les anciennes captures. */
async function cleanLegacySyncBackups(db: IDBPDatabase<TradeLabDB>): Promise<void> {
  const records = await db.getAll('syncBackups');
  for (const record of records) {
    const clean = sanitizeStoredData(record.data);
    if (!clean) continue;
    if (JSON.stringify(clean) === JSON.stringify(record.data)) continue;
    await db.put('syncBackups', { ...record, data: clean });
  }
}

/** Charge toutes les entités locales. Retourne data=null si aucune donnée n'existe encore. */
export async function loadLocalState(): Promise<LoadedLocalState> {
  const db = await getDb();
  const loadStores: StoreName[] = [...DATA_STORES, 'sync'];
  const tx = db.transaction(loadStores, 'readonly');
  const settingsP = tx.objectStore('settings').get('user');
  const lessonsP = tx.objectStore('lessonProgress').getAll();
  const streakP = tx.objectStore('streak').get('streak');
  const favoritesP = tx.objectStore('favorites').getAll();
  const coachP = tx.objectStore('coach').getAll();
  const metaP = tx.objectStore('meta').get('app');
  const syncP = tx.objectStore('sync').get('sync');

  const [
    settingsRecord,
    lessonRecords,
    streakRecord,
    favoriteRecords,
    coachRecords,
    metaRecord,
    syncRecord,
  ] = await Promise.all([
    settingsP,
    lessonsP,
    streakP,
    favoritesP,
    coachP,
    metaP,
    syncP,
  ]);
  await tx.done;

  // Nettoie en arrière-plan les copies de sécurité écrites par les anciennes versions.
  void cleanLegacySyncBackups(db).catch(() => undefined);

  const sync: SyncMeta = syncRecord ?? createDefaultSyncMeta();

  if (!settingsRecord) {
    return { data: null, sync };
  }

  const nowIso = new Date().toISOString();
  const lessonProgress: Record<string, LessonProgress> = {};
  for (const record of lessonRecords) {
    // Une entrée héritée sans identifiant de leçon est ignorée sans faire échouer le démarrage.
    if (record && typeof record.lessonId === 'string' && record.lessonId) {
      lessonProgress[record.lessonId] = record;
    }
  }

  const favorites = [...favoriteRecords]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.addedAt ?? '').localeCompare(b.addedAt ?? ''))
    .map((record) => record.id);

  // Assainit les données héritées (champs du simulateur, favoris inconnus, accent par défaut…).
  // Les bases v1 n'ont pas de série : elle est reconstruite depuis les leçons terminées.
  const data = sanitizeStoredData(
    {
      settings: settingsRecord,
      lessonProgress,
      streak: streakRecord ?? null,
      favorites,
      // Le tri et la validation sont faits par sanitizeStoredData (tolérant aux champs manquants).
      coachMessages: coachRecords,
      contentUpdatedAt: metaRecord?.contentUpdatedAt ?? settingsRecord.updatedAt ?? nowIso,
    },
    nowIso,
  );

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
    tx.objectStore('meta').put({ id: 'app', contentUpdatedAt: data.contentUpdatedAt }),
    ...Object.values(data.lessonProgress).map((item) => tx.objectStore('lessonProgress').put(item)),
    tx.objectStore('streak').put({ id: 'streak', ...data.streak }),
    ...data.favorites.map((assetId, index) =>
      tx.objectStore('favorites').put({ id: assetId, addedAt: nowIso, order: index }),
    ),
    ...data.coachMessages.map((item) => tx.objectStore('coach').put(item)),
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
  const latest = all.sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? ''))[0];
  const clean = sanitizeStoredData(latest.data);
  if (!clean) return null;
  return { ...latest, data: clean };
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
