import { afterEach, describe, expect, it } from 'vitest';
import {
  INSTALL_SNOOZE_MS,
  __resetNativeStateForTests,
  canVibrate,
  detectPlatform,
  downloadAndInstallApk,
  getHapticPattern,
  getInstallInstructions,
  getNativeAppVersion,
  getNativeSnapshot,
  haptic,
  hasNativeBridge,
  isNativeApp,
  isStandaloneFrom,
  openExternalUrl,
  saveTextFileToDevice,
  setHapticsEnabled,
  shouldOfferInstall,
} from './native';

describe('Environnement natif PWA', () => {
  it('détecte Android, iOS (y compris iPadOS tactile) et ordinateur', () => {
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/140.0 Mobile')).toBe('android');
    expect(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Mobile/15E148 Safari')).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Version/19 Safari', 5)).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Chrome/140 Safari', 0)).toBe('desktop');
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140')).toBe('desktop');
  });

  it('reconnaît le mode autonome (display-mode, iOS, référent Android)', () => {
    expect(isStandaloneFrom({ standaloneDisplay: true })).toBe(true);
    expect(isStandaloneFrom({ standaloneDisplay: false, minimalUiDisplay: true })).toBe(true);
    expect(isStandaloneFrom({ standaloneDisplay: false, iosStandalone: true })).toBe(true);
    expect(isStandaloneFrom({ standaloneDisplay: false, referrer: 'android-app://com.android.chrome/' })).toBe(true);
    expect(isStandaloneFrom({ standaloneDisplay: false, referrer: 'https://example.com' })).toBe(false);
  });

  it('propose l’installation selon la plateforme, l’invite native et le report', () => {
    const now = Date.UTC(2026, 11, 23);
    const base = { platform: 'android' as const, standalone: false, canPrompt: true, dismissedAt: null, now };
    expect(shouldOfferInstall(base)).toBe(true);
    expect(shouldOfferInstall({ ...base, canPrompt: false })).toBe(false);
    expect(shouldOfferInstall({ ...base, standalone: true })).toBe(false);
    expect(shouldOfferInstall({ ...base, platform: 'ios', canPrompt: false })).toBe(true);
    expect(shouldOfferInstall({ ...base, platform: 'desktop', canPrompt: false })).toBe(false);
    expect(shouldOfferInstall({ ...base, dismissedAt: now - 24 * 60 * 60 * 1000 })).toBe(false);
    expect(shouldOfferInstall({ ...base, dismissedAt: now - INSTALL_SNOOZE_MS - 1 })).toBe(true);
    // Une date de report dans le futur ne masque pas le bandeau indéfiniment.
    expect(shouldOfferInstall({ ...base, dismissedAt: now + 60_000 })).toBe(true);
  });

  it('fournit des instructions d’installation adaptées à chaque plateforme', () => {
    expect(getInstallInstructions('ios', false)).toContain('Sur l’écran d’accueil');
    expect(getInstallInstructions('android', false)).toContain('Installer l’application');
    expect(getInstallInstructions('desktop', false)).toContain('barre d’adresse');
    expect(getInstallInstructions('android', true)).toContain('déjà installée');
  });

  it('encadre les retours haptiques (motifs, activation, support)', () => {
    expect(getHapticPattern('tap')).toBe(8);
    expect(getHapticPattern('error')).toEqual([14, 45, 14]);
    expect(getHapticPattern('milestone')).toEqual([18, 40, 24]);
    expect(canVibrate({ enabled: true, hasVibrate: true })).toBe(true);
    expect(canVibrate({ enabled: false, hasVibrate: true })).toBe(false);
    expect(canVibrate({ enabled: true, hasVibrate: false })).toBe(false);

    __resetNativeStateForTests();
    expect(haptic('success')).toBe(false); // pas de navigator.vibrate en environnement Node
    setHapticsEnabled(false);
    expect(haptic('tap')).toBe(false);
    setHapticsEnabled(true);
    expect(getNativeSnapshot().standalone).toBe(false);
    expect(getNativeSnapshot().platform).toBe('desktop');
  });
});

describe('Pont natif Android (mises à jour et exports)', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
    delete (globalThis as { document?: unknown }).document;
  });

  it('utilise le pont pour ouvrir une URL et enregistrer un fichier', () => {
    const calls: unknown[] = [];
    (globalThis as { window?: unknown }).window = {
      TradeLabNative: {
        openExternal: (url: string) => calls.push(url),
        saveTextFile: (filename: string, mime: string, content: string) => {
          calls.push([filename, mime, content]);
          return true;
        },
      },
    };
    expect(hasNativeBridge()).toBe(true);
    expect(openExternalUrl('https://example.com/TradeLab.apk')).toBe('native');
    expect(saveTextFileToDevice('journal.csv', 'text/csv', 'a;b')).toBe(true);
    expect(calls).toEqual([
      'https://example.com/TradeLab.apk',
      ['journal.csv', 'text/csv', 'a;b'],
    ]);
  });

  it('lance le téléchargement et l’installation de l’APK via le pont', () => {
    const calls: unknown[] = [];
    (globalThis as { window?: unknown }).window = {
      TradeLabNative: {
        downloadAndInstallApk: (url: string, filename: string) => {
          calls.push([url, filename]);
          return filename === 'permission.apk' ? 'permission_required' : 'started';
        },
      },
    };
    expect(downloadAndInstallApk('https://example.com/TradeLab-1.8.0.apk', 'TradeLab-1.8.0.apk')).toBe('started');
    expect(downloadAndInstallApk('https://example.com/TradeLab-1.8.0.apk', 'permission.apk')).toBe('permission_required');
    expect(calls).toEqual([
      ['https://example.com/TradeLab-1.8.0.apk', 'TradeLab-1.8.0.apk'],
      ['https://example.com/TradeLab-1.8.0.apk', 'permission.apk'],
    ]);
    // Ancien APK sans cette fonction native : repli géré par l'appelant.
    (globalThis as { window?: unknown }).window = { TradeLabNative: { openExternal: () => undefined } };
    expect(downloadAndInstallApk('https://example.com/app.apk', 'app.apk')).toBe('unsupported');
  });

  it('lit la version de l’APK installé et distingue l’application native du site', () => {
    (globalThis as { window?: unknown }).window = {
      TradeLabNative: { getAppVersion: () => ' 2.1.1 ' },
    };
    expect(isNativeApp()).toBe(true);
    expect(getNativeAppVersion()).toBe('2.1.1');

    (globalThis as { window?: unknown }).window = { TradeLabNative: { getAppVersion: () => '   ' } };
    expect(getNativeAppVersion()).toBeNull();
    (globalThis as { window?: unknown }).window = { TradeLabNative: {} };
    expect(isNativeApp()).toBe(true);
    expect(getNativeAppVersion()).toBeNull();

    // Application Capacitor native sans pont TradeLab.
    (globalThis as { window?: unknown }).window = { Capacitor: { isNativePlatform: () => true } };
    expect(isNativeApp()).toBe(true);
    expect(getNativeAppVersion()).toBeNull();

    // Site ou PWA dans un navigateur.
    (globalThis as { window?: unknown }).window = { Capacitor: { getPlatform: () => 'web' } };
    expect(isNativeApp()).toBe(false);
    (globalThis as { window?: unknown }).window = {};
    expect(isNativeApp()).toBe(false);
    expect(getNativeAppVersion()).toBeNull();
  });

  it('retombe sur un téléchargement web classique sans pont', () => {
    (globalThis as { window?: unknown }).window = {};
    const clicks: number[] = [];
    (globalThis as { document?: unknown }).document = {
      createElement: () => ({
        style: {} as Record<string, string>,
        click: () => clicks.push(1),
        remove: () => undefined,
      }),
      body: { appendChild: () => undefined },
    };
    expect(hasNativeBridge()).toBe(false);
    expect(openExternalUrl('https://example.com/release')).toBe('opened');
    expect(clicks).toEqual([1]);
    expect(saveTextFileToDevice('journal.csv', 'text/csv', 'a;b')).toBe(false);
  });
});
