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
// Dernier état confirmé écrit : permet des sauvegardes incrémentales (uniquement ce qui a changé).
let savedSnapshot: AppData | null = null;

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
    savedSnapshot = null;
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

  savedSnapshot = data;
  return { data, sync };
}

async function writeFull(db: IDBPDatabase<TradeLabDB>, data: AppData): Promise<void> {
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

/**
 * Sauvegarde uniquement les entités modifiées depuis le dernier enregistrement.
 * Éviter de réécrire 150 leçons et tout l'historique du coach à chaque frappe garde
 * l'interface fluide, même sur un téléphone lent.
 */
export async function saveAppData(data: AppData): Promise<void> {
  const db = await getDb();
  const previous = savedSnapshot;
  if (!previous) {
    await writeFull(db, data);
    savedSnapshot = data;
    return;
  }
  if (previous === data) return;

  const nowIso = new Date().toISOString();
  const stores: StoreName[] = [];

  const settingsChanged = data.settings !== previous.settings;
  const metaChanged = data.contentUpdatedAt !== previous.contentUpdatedAt;
  const streakChanged = data.streak !== previous.streak;
  const favoritesChanged = data.favorites !== previous.favorites;
  const progressChanged = data.lessonProgress !== previous.lessonProgress;
  const coachChanged = data.coachMessages !== previous.coachMessages;

  if (settingsChanged) stores.push('settings');
  if (metaChanged) stores.push('meta');
  if (streakChanged) stores.push('streak');
  if (favoritesChanged) stores.push('favorites');
  if (progressChanged) stores.push('lessonProgress');
  if (coachChanged) stores.push('coach');
  if (stores.length === 0) {
    savedSnapshot = data;
    return;
  }

  const tx = db.transaction(stores, 'readwrite');
  const writes: Promise<unknown>[] = [];

  if (settingsChanged) writes.push(tx.objectStore('settings').put(data.settings));
  if (metaChanged) writes.push(tx.objectStore('meta').put({ id: 'app', contentUpdatedAt: data.contentUpdatedAt }));
  if (streakChanged) writes.push(tx.objectStore('streak').put({ id: 'streak', ...data.streak }));

  if (favoritesChanged) {
    const store = tx.objectStore('favorites');
    writes.push(store.clear());
    data.favorites.forEach((assetId, index) => {
      writes.push(store.put({ id: assetId, addedAt: nowIso, order: index }));
    });
  }

  if (progressChanged) {
    const store = tx.objectStore('lessonProgress');
    for (const id of Object.keys(previous.lessonProgress)) {
      if (!data.lessonProgress[id]) writes.push(store.delete(id));
    }
    for (const [id, item] of Object.entries(data.lessonProgress)) {
      if (previous.lessonProgress[id] !== item) writes.push(store.put(item));
    }
  }

  if (coachChanged) {
    const store = tx.objectStore('coach');
    const before = previous.coachMessages;
    const after = data.coachMessages;
    let isPrefix = before.length <= after.length;
    if (isPrefix) {
      for (let i = 0; i < before.length; i += 1) {
        if (before[i] !== after[i]) {
          isPrefix = false;
          break;
        }
      }
    }
    if (isPrefix) {
      for (let i = before.length; i < after.length; i += 1) writes.push(store.put(after[i]));
    } else {
      writes.push(store.clear());
      for (const item of after) writes.push(store.put(item));
    }
  }

  await Promise.all(writes);
  await tx.done;
  savedSnapshot = data;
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
  savedSnapshot = null;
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
