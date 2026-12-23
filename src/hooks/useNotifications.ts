import { useMemo } from 'react';
import type { AppNotification } from '../types';
import { ASSET_MAP } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { getQuoteStatus } from '../domain/quotes';
import { formatDateTime, formatMoney, formatPrice, formatQuantity, formatSignedMoney } from '../domain/format';
import { txRoute } from '../router';

export interface DerivedNotification extends AppNotification {
  route?: string;
  icon: 'alert' | 'info' | 'sync';
}

export function useDerivedNotifications(): { items: DerivedNotification[]; unreadCount: number } {
  const { data, sync, syncConfigured } = useApp();
  const { online } = useUI();
  const { quotes, now, providerInfo, lastRefreshAt, fetchError } = useMarketData();
  const lastRead = data.settings.notificationsLastReadAt;

  return useMemo(() => {
    const items: DerivedNotification[] = [];
    const currency = data.portfolio.currency;

    // 1. Déclenchements automatiques récents (stop-loss / take-profit).
    for (const tx of data.transactions.filter((item) => item.reason !== 'manual').slice(0, 12)) {
      const asset = ASSET_MAP[tx.assetId];
      const label = tx.reason === 'stop_loss' ? 'Stop-loss simulé déclenché' : 'Take-profit simulé atteint';
      items.push({
        id: `trigger-${tx.id}`,
        title: label,
        message: `${asset?.name ?? tx.assetId} : ${formatQuantity(tx.quantity)} ${asset?.symbol ?? ''} vendus à ${formatPrice(tx.price, tx.priceCurrency, asset?.precision ?? 2)}. Résultat réalisé : ${formatSignedMoney(tx.realizedPnl, tx.portfolioCurrency)}.`,
        kind: 'alert',
        createdAt: tx.date,
        read: Boolean(lastRead && tx.date <= lastRead),
        route: txRoute(tx.id),
        icon: 'alert',
      });
    }

    // 2. Surveillance en pause ou positions non valorisées.
    for (const position of data.positions) {
      const asset = ASSET_MAP[position.assetId];
      if (!asset) continue;
      const quote = quotes[position.assetId] ?? null;
      const status = getQuoteStatus(quote, now);
      const hasLevels = position.stopLoss !== null || position.takeProfit !== null;
      if (hasLevels && !status.executable) {
        items.push({
          id: `paused-${position.id}`,
          title: 'Surveillance des niveaux en pause',
          message: `${asset.name} : ${status.kind === 'stale' ? 'cotation périmée' : 'cotation indisponible'}. Le stop-loss et le take-profit ne seront pas évalués tant que les données ne seront pas actualisées.`,
          kind: 'info',
          createdAt: lastRefreshAt ?? data.settings.updatedAt,
          read: true,
          route: '/simulator',
          icon: 'info',
        });
      }
    }

    // 3. Synchronisation.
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

    // 4. Informations sur la source de données.
    if (providerInfo.isDemo) {
      items.push({
        id: 'demo-mode',
        title: 'Mode démonstration actif',
        message: `${providerInfo.detail} Toutes les cotations portent la mention « DONNÉES SIMULÉES ».`,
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
        createdAt: lastRefreshAt ?? now.toString(),
        read: Boolean(lastRead && (lastRefreshAt ?? '') <= lastRead),
        icon: 'alert',
      });
    }
    if (!online) {
      items.push({
        id: 'offline',
        title: 'Vous êtes hors ligne',
        message: 'Le simulateur, le journal et les leçons restent disponibles. Les cotations en direct et la synchronisation attendront la reconnexion.',
        kind: 'info',
        createdAt: data.settings.updatedAt,
        read: true,
        icon: 'info',
      });
    }

    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const unreadCount = items.filter((item) => !item.read && item.kind !== 'info').length;
    return { items, unreadCount };
  }, [data.transactions, data.positions, data.portfolio.currency, data.settings.notificationsLastReadAt, data.settings.createdAt, data.settings.updatedAt, data.contentUpdatedAt, sync, syncConfigured, quotes, now, providerInfo, lastRefreshAt, fetchError, online]);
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
