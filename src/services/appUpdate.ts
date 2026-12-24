import { APP_VERSION } from '../state/defaults';
import { downloadAndInstallApk, getNativeAppVersion, hasNativeBridge, isNativeApp, openExternalUrl } from './native';
import {
  APP_UPDATE_CHECK_INTERVAL_MS,
  buildUpdateInfo,
  createAppUpdateStore,
  isNewerVersion,
  resolveInstalledVersion,
  shouldCheckUpdate,
  type ApkInstallStatus,
  type AppUpdateInfo,
  type GitHubRelease,
} from './appUpdateCore';

export type AppUpdateCheckResult = 'update' | 'current' | 'offline' | 'error' | 'unsupported';

const REPO = 'montecotsacha-hash/TradeLab';
const LATEST_RELEASE_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const RELEASES_URL = `https://api.github.com/repos/${REPO}/releases?per_page=1`;

let store = createAppUpdateStore();
let initStarted = false;

export function subscribeAppUpdate(listener: () => void): () => void {
  return store.subscribe(listener);
}

export function getAppUpdateSnapshot() {
  return store.getSnapshot();
}

export function __setAppUpdateStoreForTests(s: ReturnType<typeof createAppUpdateStore>): void {
  store = s;
}

export function __resetAppUpdateForTests(): void {
  initStarted = false;
  store = createAppUpdateStore();
}

async function fetchJson(url: string, fetchImpl: typeof fetch): Promise<unknown> {
  const response = await fetchImpl(url, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function fetchLatestRelease(fetchImpl: typeof fetch = fetch): Promise<GitHubRelease> {
  try {
    return (await fetchJson(LATEST_RELEASE_URL, fetchImpl)) as GitHubRelease;
  } catch (first) {
    // Si « latest » échoue (release sans tag stable, limite…), on lit la liste des releases.
    const list = await fetchJson(RELEASES_URL, fetchImpl);
    if (Array.isArray(list) && list.length > 0) return list[0] as GitHubRelease;
    throw first;
  }
}

/** Version installée : versionName de l'APK sur Android, version du bundle sur le web. */
export function getInstalledAppVersion(): string {
  return resolveInstalledVersion(getNativeAppVersion(), APP_VERSION);
}

export async function checkForAppUpdate(
  options: { silent?: boolean; currentVersion?: string } = {},
): Promise<AppUpdateCheckResult> {
  const currentVersion = options.currentVersion ?? getInstalledAppVersion();
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return 'unsupported';
  store.markChecking();
  try {
    const release = await fetchLatestRelease();
    store.setCheckedAt(Date.now());
    const info = buildUpdateInfo(release);
    if (isNewerVersion(info.version, currentVersion)) {
      store.markAvailable(info);
      return 'update';
    }
    store.markUpToDate();
    return 'current';
  } catch {
    store.markError('Vérification impossible.');
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
    return 'error';
  }
}

export type ApplyAppUpdateOutcome = 'started' | 'permission_required' | 'opened' | 'unavailable' | 'error';

/** Déduit un nom de fichier APK sûr depuis l'URL de la release. */
export function apkFileNameFromUrl(url: string, version: string): string {
  const match = url.match(/\/([^/?#]+\.apk)(?:[?#]|$)/i);
  const raw = match ? match[1] : `TradeLab-${version}.apk`;
  return raw.replace(/[^A-Za-z0-9._-]/g, '_');
}

/**
 * Lance la mise à jour.
 * Dans l'application Android, le pont natif télécharge l'APK dans l'application
 * puis ouvre l'installateur système. Sur le web, un nouvel onglet ouvre la release.
 */
export async function applyAppUpdate(): Promise<ApplyAppUpdateOutcome> {
  const info = store.getSnapshot().info as AppUpdateInfo | null;
  if (!info) return 'unavailable';
  if (hasNativeBridge()) {
    if (info.apkUrl) {
      const result = downloadAndInstallApk(info.apkUrl, apkFileNameFromUrl(info.apkUrl, info.version));
      if (result === 'started') {
        store.setInstallStatus('downloading', 'Téléchargement de la mise à jour…');
        return 'started';
      }
      if (result === 'permission_required') {
        store.setInstallStatus(
          'permission_required',
          'Autorisez l’installation depuis TradeLab : le téléchargement reprendra automatiquement.'
        );
        return 'permission_required';
      }
      if (result === 'error') {
        store.setInstallStatus('failed', 'Impossible de lancer le téléchargement de la mise à jour.');
        return 'error';
      }
      // Ancien APK sans fonction native de téléchargement : repli sur le navigateur.
      const fallback = openExternalUrl(info.apkUrl);
      return fallback === 'error' ? 'error' : 'opened';
    }
  }
  if (!info.downloadUrl) return 'unavailable';
  const outcome = openExternalUrl(info.downloadUrl);
  return outcome === 'error' ? 'error' : 'opened';
}

function handleNativeUpdateEvent(event: Event): void {
  const detail = (event as CustomEvent<{ status?: string; message?: string }>).detail;
  const status = detail?.status;
  const message = detail?.message ? detail.message : null;
  if (status === 'up_to_date') {
    // L'APK installé (ou le fichier téléchargé) est déjà à jour : plus de bandeau
    // et état d'installation remis à zéro pour un futur contrôle.
    store.markUpToDate();
    store.setInstallStatus('idle', null);
    store.setCheckedAt(Date.now());
    return;
  }
  if (status === 'idle') {
    // Retour de l'installateur sans mise à jour appliquée : le bouton redevient actif.
    store.setInstallStatus('idle', null);
    return;
  }
  const allowed: ApkInstallStatus[] = ['downloading', 'installing', 'permission_required', 'failed'];
  if (status && (allowed as string[]).includes(status)) {
    store.setInstallStatus(status as ApkInstallStatus, message);
  }
}

export function initAppUpdate(): void {
  if (initStarted || typeof window === 'undefined') return;
  initStarted = true;
  // Les releases GitHub concernent l'APK Android ; la PWA a son propre service worker.
  if (!isNativeApp()) return;

  const autoCheck = () => {
    if (document.visibilityState !== 'visible') return;
    if (!shouldCheckUpdate(store.getSnapshot().lastCheckedAt, Date.now())) return;
    void checkForAppUpdate({ silent: true });
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') autoCheck();
  });
  window.addEventListener('tradelab:update', handleNativeUpdateEvent);
  window.addEventListener('online', () => autoCheck());
  window.setInterval(() => {
    if (document.visibilityState === 'visible') autoCheck();
  }, Math.min(APP_UPDATE_CHECK_INTERVAL_MS, 10 * 60 * 1000));

  window.setTimeout(() => {
    if (document.visibilityState === 'visible') autoCheck();
  }, 1500);
}