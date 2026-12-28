/**
 * Capacités de l'appareil utilisées par TradeLab :
 * partage natif, stockage persistant et estimation d'espace, badge de l'icône.
 */

export { requestPersistentStorage } from './db';

// ── Partage natif ────────────────────────────────────────────────────────────

export interface AppSharePayload {
  title: string;
  text: string;
  url: string;
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'unavailable';

/** Construit un message de partage propre, sans hash ni paramètres de suivi. */
export function buildAppSharePayload(rawUrl: string): AppSharePayload {
  let cleanUrl = rawUrl.split('#')[0].split('?')[0];
  try {
    const parsed = new URL(rawUrl);
    cleanUrl = `${parsed.origin}${parsed.pathname}`;
  } catch {
    // URL relative ou incomplète : on garde la version nettoyée par découpage.
  }
  return {
    title: 'TradeLab — Apprendre les marchés',
    text: 'Découvre TradeLab : plus de 1 000 leçons, le suivi des marchés et un coach pédagogique pour apprendre à lire les marchés et gérer le risque.',
    url: cleanUrl,
  };
}

/**
 * Ouvre la feuille de partage Android (navigator.share) si elle existe.
 * Sinon, copie le lien dans le presse-papiers.
 */
export async function shareApp(rawUrl: string): Promise<ShareOutcome> {
  if (typeof navigator === 'undefined') return 'unavailable';
  const payload = buildAppSharePayload(rawUrl);
  const nav = navigator as Navigator & { share?: (data: { title: string; text: string; url: string }) => Promise<void> };
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ title: payload.title, text: payload.text, url: payload.url });
      return 'shared';
    } catch (error) {
      if ((error as { name?: string } | null)?.name === 'AbortError') return 'cancelled';
      // Autre erreur (permission refusée…) : on tente la copie du lien.
    }
  }
  try {
    if (nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      await nav.clipboard.writeText(`${payload.text} ${payload.url}`);
      return 'copied';
    }
  } catch {
    // Presse-papiers indisponible : on le signale sans bloquer.
  }
  return 'unavailable';
}

// ── Stockage local ───────────────────────────────────────────────────────────

export interface StorageStatus {
  supported: boolean;
  persisted: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${Math.round(bytes)} o`;
  const units = ['Ko', 'Mo', 'Go', 'To'];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const decimals = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  const formatted = value.toFixed(decimals).replace('.', ',').replace(/,0+$/, '').replace(/,(\d*?)0+$/, ',$1');
  return `${formatted} ${units[unitIndex]}`;
}

export function computeStoragePercent(usageBytes: number | null, quotaBytes: number | null): number | null {
  if (usageBytes === null || quotaBytes === null) return null;
  if (!Number.isFinite(usageBytes) || !Number.isFinite(quotaBytes) || usageBytes < 0 || quotaBytes <= 0) return null;
  return Math.min(100, Math.round((usageBytes / quotaBytes) * 1000) / 10);
}

export async function getStorageStatus(): Promise<StorageStatus> {
  if (typeof navigator === 'undefined' || !navigator.storage) {
    return { supported: false, persisted: false, usageBytes: null, quotaBytes: null };
  }
  const storage = navigator.storage;
  let persisted = false;
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;
  try {
    if (typeof storage.persisted === 'function') persisted = await storage.persisted();
  } catch {
    // API refusée : on considère le stockage comme non protégé.
  }
  try {
    if (typeof storage.estimate === 'function') {
      const estimate = await storage.estimate();
      usageBytes = typeof estimate.usage === 'number' ? estimate.usage : null;
      quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : null;
    }
  } catch {
    // Estimation indisponible : on affiche seulement l'état de protection.
  }
  return { supported: true, persisted, usageBytes, quotaBytes };
}

// ── Badge de l'icône de l'application ────────────────────────────────────────

export function normalizeBadgeCount(unreadCount: number): number {
  if (!Number.isFinite(unreadCount) || unreadCount <= 0) return 0;
  return Math.min(99, Math.floor(unreadCount));
}

/**
 * Met à jour le badge de l'icône (Badging API, Chrome Android / ordinateur).
 * Un compteur à zéro retire le badge.
 */
export async function syncAppBadge(unreadCount: number): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    setAppBadge?: (contents?: number) => Promise<void>;
    clearAppBadge?: () => Promise<void>;
  };
  if (typeof nav.setAppBadge !== 'function' && typeof nav.clearAppBadge !== 'function') return false;
  const count = normalizeBadgeCount(unreadCount);
  try {
    if (count === 0) {
      if (typeof nav.clearAppBadge === 'function') await nav.clearAppBadge();
      else await nav.setAppBadge?.(0);
    } else {
      await nav.setAppBadge?.(count);
    }
    return true;
  } catch {
    return false;
  }
}
