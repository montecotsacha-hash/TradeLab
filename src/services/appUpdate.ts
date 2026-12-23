import { APP_VERSION } from '../state/defaults';
import { hasNativeBridge, openExternalUrl } from './native';
import {
  APP_UPDATE_CHECK_INTERVAL_MS,
  buildUpdateInfo,
  createAppUpdateStore,
  isNewerVersion,
  shouldCheckUpdate,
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

export async function checkForAppUpdate(
  options: { silent?: boolean; currentVersion?: string } = {},
): Promise<AppUpdateCheckResult> {
  const currentVersion = options.currentVersion ?? APP_VERSION;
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

/**
 * Lance le téléchargement de l'APK de la nouvelle version.
 * Dans l'application Android, le pont natif ouvre le navigateur système
 * (téléchargement fiable). Sur le web, un nouvel onglet ouvre le fichier.
 */
export async function applyAppUpdate(): Promise<'opened' | 'unavailable' | 'error'> {
  const info = store.getSnapshot().info as AppUpdateInfo | null;
  if (!info) return 'unavailable';
  // Dans l'APK Android on télécharge l'APK ; sur le web on ouvre la page de la release.
  const url = hasNativeBridge() ? (info.apkUrl ?? info.downloadUrl) : info.downloadUrl;
  if (!url) return 'unavailable';
  const outcome = openExternalUrl(url);
  return outcome === 'error' ? 'error' : 'opened';
}

export function initAppUpdate(): void {
  if (initStarted || typeof window === 'undefined') return;
  initStarted = true;

  const autoCheck = () => {
    if (document.visibilityState !== 'visible') return;
    if (!shouldCheckUpdate(store.getSnapshot().lastCheckedAt, Date.now())) return;
    void checkForAppUpdate({ silent: true });
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') autoCheck();
  });
  window.addEventListener('online', () => autoCheck());
  window.setInterval(() => {
    if (document.visibilityState === 'visible') autoCheck();
  }, Math.min(APP_UPDATE_CHECK_INTERVAL_MS, 10 * 60 * 1000));

  window.setTimeout(() => {
    if (document.visibilityState === 'visible') autoCheck();
  }, 1500);
}