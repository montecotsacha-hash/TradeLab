import { describe, expect, it, vi } from 'vitest';
import {
  buildAppSharePayload,
  computeStoragePercent,
  formatBytes,
  getStorageStatus,
  normalizeBadgeCount,
  shareApp,
  syncAppBadge,
} from './device';

describe('Capacités de l’appareil', () => {
  it('prépare un partage propre sans hash ni paramètres', () => {
    const payload = buildAppSharePayload('https://tradelab-14h1ya.freebuff.site/?utm=1#/academy');
    expect(payload.url).toBe('https://tradelab-14h1ya.freebuff.site/');
    expect(payload.title).toContain('TradeLab');
    expect(payload.text).toContain('sans risquer d’argent réel');
    expect(buildAppSharePayload('https://exemple.test/app?x=1#/home').url).toBe('https://exemple.test/app');
  });

  it('formate les tailles de stockage en français', () => {
    expect(formatBytes(0)).toBe('0 o');
    expect(formatBytes(512)).toBe('512 o');
    expect(formatBytes(1536)).toBe('1,5 Ko');
    expect(formatBytes(1024 * 1024)).toBe('1 Mo');
    expect(formatBytes(10 * 1024 * 1024)).toBe('10 Mo');
    expect(formatBytes(2.5 * 1024 * 1024 * 1024)).toBe('2,5 Go');
    expect(formatBytes(null)).toBe('—');
    expect(formatBytes(Number.NaN)).toBe('—');
    expect(formatBytes(-10)).toBe('—');
  });

  it('calcule un pourcentage d’occupation borné', () => {
    expect(computeStoragePercent(25, 100)).toBe(25);
    expect(computeStoragePercent(1, 3)).toBe(33.3);
    expect(computeStoragePercent(500, 100)).toBe(100);
    expect(computeStoragePercent(null, 100)).toBeNull();
    expect(computeStoragePercent(10, 0)).toBeNull();
    expect(computeStoragePercent(-5, 100)).toBeNull();
    expect(computeStoragePercent(Number.NaN, 100)).toBeNull();
  });

  it('normalise le compteur du badge de l’icône', () => {
    expect(normalizeBadgeCount(-3)).toBe(0);
    expect(normalizeBadgeCount(0)).toBe(0);
    expect(normalizeBadgeCount(Number.NaN)).toBe(0);
    expect(normalizeBadgeCount(4)).toBe(4);
    expect(normalizeBadgeCount(7.9)).toBe(7);
    expect(normalizeBadgeCount(250)).toBe(99);
  });

  it('reste silencieux quand les API natives manquent (environnement Node)', async () => {
    expect(await shareApp('https://exemple.test/')).toBe('unavailable');
    expect(await getStorageStatus()).toEqual({ supported: false, persisted: false, usageBytes: null, quotaBytes: null });
    expect(await syncAppBadge(3)).toBe(false);
  });

  it('utilise partage, presse-papiers et badge quand ils existent', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn().mockResolvedValue(undefined);
    const setAppBadge = vi.fn().mockResolvedValue(undefined);
    const clearAppBadge = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      share,
      clipboard: { writeText },
      setAppBadge,
      clearAppBadge,
      storage: {
        persisted: vi.fn().mockResolvedValue(true),
        estimate: vi.fn().mockResolvedValue({ usage: 2048, quota: 8192 }),
      },
    });
    try {
      expect(await shareApp('https://exemple.test/#/home')).toBe('shared');
      expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: 'https://exemple.test/' }));

      share.mockRejectedValueOnce(Object.assign(new Error('annulé'), { name: 'AbortError' }));
      expect(await shareApp('https://exemple.test/')).toBe('cancelled');

      share.mockRejectedValueOnce(new Error('refusé'));
      expect(await shareApp('https://exemple.test/')).toBe('copied');
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('https://exemple.test/'));

      expect(await syncAppBadge(5)).toBe(true);
      expect(setAppBadge).toHaveBeenCalledWith(5);
      expect(await syncAppBadge(0)).toBe(true);
      expect(clearAppBadge).toHaveBeenCalled();

      expect(await getStorageStatus()).toEqual({ supported: true, persisted: true, usageBytes: 2048, quotaBytes: 8192 });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
