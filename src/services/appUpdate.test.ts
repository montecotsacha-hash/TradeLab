import { afterEach, describe, expect, it } from 'vitest';
import {
  __resetAppUpdateForTests,
  __setAppUpdateStoreForTests,
  apkFileNameFromUrl,
  checkForAppUpdate,
  fetchLatestRelease,
  getInstalledAppVersion,
} from './appUpdate';
import { createAppUpdateStore } from './appUpdateCore';
import { APP_VERSION } from '../state/defaults';

describe('Dernière release GitHub', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('lit la version native de l’APK quand elle existe, sinon celle du bundle web', () => {
    delete (globalThis as { window?: unknown }).window;
    expect(getInstalledAppVersion()).toBe(APP_VERSION);
    (globalThis as { window?: unknown }).window = { TradeLabNative: { getAppVersion: () => '2.1.1' } };
    expect(getInstalledAppVersion()).toBe('2.1.1');
    (globalThis as { window?: unknown }).window = { TradeLabNative: { getAppVersion: () => '' } };
    expect(getInstalledAppVersion()).toBe(APP_VERSION);
  });

  it('lit l’API latest puis retombe sur la liste des releases', async () => {
    const calls: string[] = [];
    const fakeFetch = (async (url: string | URL | Request) => {
      calls.push(String(url));
      if (String(url).endsWith('/latest')) {
        return new Response('indisponible', { status: 404 });
      }
      return new Response(JSON.stringify([{ tag_name: 'v2.0.0' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const release = await fetchLatestRelease(fakeFetch);

    expect(release.tag_name).toBe('v2.0.0');
    expect(calls).toHaveLength(2);
    expect(calls[0]).toContain('/releases/latest');
    expect(calls[1]).toContain('/releases?per_page=5');
  });

  it('ignore une pré-release renvoyée par latest et lit la liste des releases stables', async () => {
    const fakeFetch = (async (url: string | URL | Request) => {
      if (String(url).endsWith('/latest')) {
        return new Response(JSON.stringify({ tag_name: 'v3.0.0', prerelease: true }), { status: 200 });
      }
      return new Response(
        JSON.stringify([
          { tag_name: 'v3.0.0-rc.1', prerelease: true },
          { tag_name: 'v2.2.0-beta.1', prerelease: true },
          { tag_name: 'v2.1.2' },
        ]),
        { status: 200 },
      );
    }) as unknown as typeof fetch;

    const release = await fetchLatestRelease(fakeFetch);
    expect(release.tag_name).toBe('v2.1.2');
  });

  it('signale une version disponible et date la vérification réussie', async () => {
    (globalThis as { window?: unknown }).window = {};
    __resetAppUpdateForTests();
    const store = createAppUpdateStore();
    __setAppUpdateStoreForTests(store);
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ tag_name: 'v9.0.0', assets: [] }), { status: 200 })) as typeof fetch;
    try {
      expect(await checkForAppUpdate({ silent: true, currentVersion: '2.1.1' })).toBe('update');
      expect(store.getSnapshot()).toMatchObject({ available: true, checking: false, error: null });
      expect(store.getSnapshot().info?.version).toBe('9.0.0');
      expect(store.getSnapshot().lastCheckedAt).not.toBeNull();

      globalThis.fetch = (async () =>
        new Response(JSON.stringify({ tag_name: 'v2.1.1', assets: [] }), { status: 200 })) as typeof fetch;
      expect(await checkForAppUpdate({ silent: true, currentVersion: '2.1.1' })).toBe('current');
      expect(store.getSnapshot().available).toBe(false);
    } finally {
      globalThis.fetch = originalFetch;
      __resetAppUpdateForTests();
    }
  });

  it('ne date pas une vérification en échec pour réessayer au retour du réseau', async () => {
    (globalThis as { window?: unknown }).window = {};
    __resetAppUpdateForTests();
    const store = createAppUpdateStore();
    __setAppUpdateStoreForTests(store);
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new TypeError('réseau indisponible');
    }) as typeof fetch;
    try {
      expect(await checkForAppUpdate({ silent: true, currentVersion: '2.1.1' })).toBe('error');
      expect(store.getSnapshot().lastCheckedAt).toBeNull();
      expect(store.getSnapshot().checking).toBe(false);
      expect(store.getSnapshot().error).toBeTruthy();
    } finally {
      globalThis.fetch = originalFetch;
      __resetAppUpdateForTests();
    }
  });

  it('déduit un nom de fichier APK sûr depuis l’URL de la release', () => {
    expect(
      apkFileNameFromUrl('https://github.com/org/repo/releases/download/v1.8.0/TradeLab-1.8.0-debug.apk', '1.8.0'),
    ).toBe('TradeLab-1.8.0-debug.apk');
    expect(apkFileNameFromUrl('https://example.com/download?id=1', '1.8.0')).toBe('TradeLab-1.8.0.apk');
    expect(apkFileNameFromUrl('https://example.com/app%20final.apk?x=1', '1.8.0')).toBe('app_20final.apk');
  });
});
