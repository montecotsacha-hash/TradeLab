import type { AppData, SyncMeta, UserSettings } from '../types';
import { DEFAULT_ACCENT } from '../theme/scheme';
import { createEmptyStreak } from '../domain/streak';

export const APP_NAME = 'TradeLab';
export const APP_VERSION = '1.9.5';
export const BACKUP_SCHEMA_VERSION = 1;
export const APP_REPO_URL = 'https://github.com/montecotsacha-hash/TradeLab';

export const DISCLAIMER_TEXT =
  "TradeLab est un outil pédagogique d’information sur les marchés. Les cours affichés sont indicatifs et ne constituent pas des conseils financiers. Aucune transaction réelle n’est proposée.";

export function createDefaultSettings(nowIso: string): UserSettings {
  return {
    id: 'user',
    name: '',
    currency: 'EUR',
    theme: 'system',
    accentColor: DEFAULT_ACCENT,
    motion: 'full',
    motionMigrated: true,
    hapticsEnabled: true,
    level: 'beginner',
    interestedMarkets: ['crypto', 'stocks'],
    learningGoals: [],
    onboardingCompleted: false,
    disclaimerAcknowledgedAt: null,
    notificationsLastReadAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function createDefaultSyncMeta(): SyncMeta {
  return {
    id: 'sync',
    lastSyncAt: null,
    lastSyncError: null,
    lastRemoteUpdatedAt: null,
    conflictBackup: null,
  };
}

export function createDefaultData(nowIso: string): AppData {
  return {
    settings: createDefaultSettings(nowIso),
    lessonProgress: {},
    streak: createEmptyStreak(),
    favorites: [],
    coachMessages: [],
    contentUpdatedAt: nowIso,
  };
}
