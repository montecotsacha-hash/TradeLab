import { describe, expect, it, vi } from 'vitest';
import {
  APP_UPDATE_CHECK_INTERVAL_MS,
  buildUpdateInfo,
  compareVersions,
  createAppUpdateStore,
  findApkAsset,
  isNewerVersion,
  normalizeVersionTag,
  parseVersionParts,
  pickLatestRelease,
  resolveInstalledVersion,
  shouldCheckUpdate,
} from './appUpdateCore';

describe('Détection de nouvelle version TradeLab', () => {
  it('normalise et compare des versions', () => {
    expect(normalizeVersionTag('v1.5.1')).toBe('1.5.1');
    expect(parseVersionParts('1.2.3')).toEqual([1, 2, 3]);
    expect(compareVersions('1.5.2', '1.5.1')).toBe(1);
    expect(compareVersions('1.5.1', '1.5.1')).toBe(0);
    expect(compareVersions('1.4.9', '1.5.0')).toBe(-1);
    expect(isNewerVersion('1.6.0', '1.5.1')).toBe(true);
    expect(isNewerVersion('1.5.1', '1.5.1')).toBe(false);
    expect(isNewerVersion('1.4.0', '1.5.1')).toBe(false);
  });

  it('privilégie la version de l’APK installé sur celle du bundle web', () => {
    expect(resolveInstalledVersion('2.1.1', '2.1.0')).toBe('2.1.1');
    expect(resolveInstalledVersion('2.1.0', '2.1.1')).toBe('2.1.0');
    expect(resolveInstalledVersion(' v2.1.1 ', '2.1.0')).toBe('2.1.1');
    expect(resolveInstalledVersion(null, '2.1.0')).toBe('2.1.0');
    expect(resolveInstalledVersion('', '2.1.0')).toBe('2.1.0');
    expect(resolveInstalledVersion('inconnue', '2.1.0')).toBe('2.1.0');
  });

  it('trouve l’asset APK et construit les infos de release', () => {
    const release = {
      tag_name: 'v1.6.0',
      name: 'TradeLab 1.6.0',
      body: 'notes',
      published_at: '2026-12-24T00:00:00Z',
      html_url: 'https://example.com/release',
      assets: [
        { name: 'source.zip', browser_download_url: 'https://example.com/src.zip' },
        { name: 'TradeLab-1.6.0-debug.apk', browser_download_url: 'https://example.com/app.apk' },
      ],
    };
    expect(findApkAsset(release)?.name).toBe('TradeLab-1.6.0-debug.apk');
    const info = buildUpdateInfo(release);
    expect(info.version).toBe('1.6.0');
    expect(info.apkUrl).toBe('https://example.com/app.apk');
    expect(info.notes).toBe('notes');
  });

  it('ignore les brouillons et les pré-releases dans la liste des releases', () => {
    expect(pickLatestRelease(null)).toBeNull();
    expect(pickLatestRelease([{ tag_name: '' }, { tag_name: 'nightly' }])).toBeNull();
    const picked = pickLatestRelease([
      { tag_name: 'v2.2.0', draft: true },
      { tag_name: 'v2.2.0-beta.1', prerelease: true },
      { tag_name: 'v2.1.2' },
      { tag_name: 'v2.1.1' },
    ]);
    expect(picked?.tag_name).toBe('v2.1.2');
  });

  it('espace les vérifications et met à jour l’état', () => {
    expect(shouldCheckUpdate(null, 1000)).toBe(true);
    expect(shouldCheckUpdate(1000, 1000 + APP_UPDATE_CHECK_INTERVAL_MS - 1)).toBe(false);
    expect(shouldCheckUpdate(1000, 1000 + APP_UPDATE_CHECK_INTERVAL_MS)).toBe(true);

    const store = createAppUpdateStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.markChecking();
    expect(store.getSnapshot().checking).toBe(true);
    store.markAvailable(buildUpdateInfo({ tag_name: 'v2.0.0', assets: [] }));
    expect(store.getSnapshot().available).toBe(true);
    expect(store.getSnapshot().info?.version).toBe('2.0.0');
    store.dismiss();
    expect(store.getSnapshot().dismissed).toBe(true);
    store.markUpToDate();
    expect(store.getSnapshot().available).toBe(false);
    store.setCheckedAt(123);
    expect(store.getSnapshot().lastCheckedAt).toBe(123);
    store.setInstallStatus('downloading', 'Téléchargement…');
    expect(store.getSnapshot().installStatus).toBe('downloading');
    expect(store.getSnapshot().installMessage).toBe('Téléchargement…');
    store.setInstallStatus('failed', 'Échec');
    expect(store.getSnapshot().installStatus).toBe('failed');
    store.reset();
    expect(store.getSnapshot().installStatus).toBe('idle');
    expect(store.getSnapshot().installMessage).toBeNull();
    unsubscribe();
    store.setCheckedAt(456);
    expect(listener).toHaveBeenCalled();
  });
});