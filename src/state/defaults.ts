import type { AppData, Portfolio, SyncMeta, UserSettings } from '../types';
import { DEFAULT_ACCENT } from '../theme/scheme';
import { createEmptyStreak } from '../domain/streak';

export const APP_NAME = 'TradeLab';
export const APP_VERSION = '1.7.1';
export const BACKUP_SCHEMA_VERSION = 1;
export const APP_REPO_URL = 'https://github.com/montecotsacha-hash/TradeLab';

export const DISCLAIMER_TEXT =
  "TradeLab est un outil pédagogique de simulation. Les opérations sont fictives et ne constituent pas des transactions réelles ni des conseils financiers. Les résultats simulés ne préjugent pas des résultats obtenus sur les marchés.";

export const FICTIONAL_CAPITAL_TEXT =
  "Il s'agit exclusivement d'argent fictif. Aucun dépôt, aucun compte bancaire et aucune transaction réelle ne sont nécessaires.";

export function createDefaultSettings(nowIso: string): UserSettings {
  return {
    id: 'user',
    name: '',
    currency: 'EUR',
    theme: 'system',
    accentColor: DEFAULT_ACCENT,
    motion: 'system',
    hapticsEnabled: true,
    level: 'beginner',
    interestedMarkets: ['crypto', 'stocks'],
    learningGoals: [],
    onboardingCompleted: false,
    disclaimerAcknowledgedAt: null,
    marketDataMode: 'auto',
    notificationsLastReadAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function createDefaultPortfolio(currency = 'EUR', nowIso: string): Portfolio {
  return {
    id: 'current',
    initialCapital: '0.00',
    cash: '0.00',
    currency,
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
    portfolio: createDefaultPortfolio('EUR', nowIso),
    positions: [],
    transactions: [],
    journal: [],
    lessonProgress: {},
    streak: createEmptyStreak(),
    favorites: [],
    coachMessages: [],
    snapshots: [],
    contentUpdatedAt: nowIso,
  };
}
