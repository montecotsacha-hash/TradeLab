import { useMemo } from 'react';
import type { AppNotification } from '../types';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { formatDateTime } from '../domain/format';

export interface DerivedNotification extends AppNotification {
  route?: string;
  icon: 'alert' | 'info' | 'sync';
}

export function useDerivedNotifications(): { items: DerivedNotification[]; unreadCount: number } {
  const { data, sync, syncConfigured } = useApp();
  const { online } = useUI();
  const { providerInfo, lastRefreshAt, fetchError, now } = useMarketData();
  const lastRead = data.settings.notificationsLastReadAt;

  return useMemo(() => {
    const items: DerivedNotification[] = [];

    // 1. Synchronisation.
    if (syncConfigured && sync.lastSyncError) {
      items.push({
        id: 'sync-error',
        title: 'Erreur de synchronisation',
        message: sync.lastSyncError,
        kind: 'sync',
        createdAt: sync.lastSyncAt ?? data.contentUpdatedAt,
        read: Boolean(lastRead && (sync.lastSyncAt ?? data.contentUpdatedAt) <= lastRead),
        route: '/settings?section=sync',
        icon: 'sync',
      });
    }
    if (syncConfigured && sync.conflictBackup) {
      items.push({
        id: 'sync-conflict',
        title: 'Conflit de synchronisation à résoudre',
        message: 'Les versions locale et distante ont changé. Une copie locale de sécurité est conservée ; choisissez la version à garder dans les paramètres.',
        kind: 'sync',
        createdAt: sync.conflictBackup.savedAt,
        read: Boolean(lastRead && sync.conflictBackup.savedAt <= lastRead),
        route: '/settings?section=sync',
        icon: 'sync',
      });
    }

    // 2. Informations sur la source de données.
    if (providerInfo.kind === 'unavailable') {
      items.push({
        id: 'market-unavailable',
        title: 'Cotations momentanément indisponibles',
        message: providerInfo.detail,
        kind: 'info',
        createdAt: lastRefreshAt ?? data.settings.createdAt,
        read: true,
        icon: 'info',
      });
    }
    if (fetchError) {
      items.push({
        id: 'market-fetch-error',
        title: 'Données de marché momentanément indisponibles',
        message: fetchError,
        kind: 'alert',
        createdAt: lastRefreshAt ?? new Date(now).toISOString(),
        read: Boolean(lastRead && (lastRefreshAt ?? '') <= lastRead),
        icon: 'alert',
      });
    }
    if (!online) {
      items.push({
        id: 'offline',
        title: 'Vous êtes hors ligne',
        message: 'Les leçons, le glossaire et vos favoris restent disponibles. Les cotations en direct et la synchronisation attendront la reconnexion.',
        kind: 'info',
        createdAt: data.settings.updatedAt,
        read: true,
        icon: 'info',
      });
    }

    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const unreadCount = items.filter((item) => !item.read && item.kind !== 'info').length;
    return { items, unreadCount };
  }, [data.settings.notificationsLastReadAt, data.settings.createdAt, data.settings.updatedAt, data.contentUpdatedAt, sync, syncConfigured, providerInfo, lastRefreshAt, fetchError, online, now]);
}

export function formatNotificationTime(createdAt: string): string {
  const time = Date.parse(createdAt);
  if (!Number.isFinite(time)) return '';
  const diff = Date.now() - time;
  if (diff < 60_000) return "à l'instant";
  if (diff < 3_600_000) return `il y a ${Math.round(diff / 60_000)} min`;
  if (diff < 86_400_000) return `il y a ${Math.round(diff / 3_600_000)} h`;
  return formatDateTime(createdAt);
}
