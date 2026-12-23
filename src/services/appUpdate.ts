import { APP_VERSION } from '../state/defaults';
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

export async function fetchLatestRelease(fetchImpl: typeof fetch = fetch): Promise<GitHubRelease> {
  const response = await fetchImpl(LATEST_RELEASE_URL, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as GitHubRelease;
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

export async function applyAppUpdate(): Promise<'downloading' | 'opened' | 'unavailable' | 'error'> {
  const info = store.getSnapshot().info as AppUpdateInfo | null;
  if (!info) return 'unavailable';
  const url = info.apkUrl ?? info.downloadUrl;
  if (!url) return 'unavailable';
  try {
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = info.apkUrl ? `TradeLab-${info.version}.apk` : 'TradeLab-mise-a-jour';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    return 'downloading';
  } catch {
    try {
      window.open(url, '_blank', 'noopener');
      return 'opened';
    } catch {
      return 'error';
    }
  }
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
  window.setInterval(() => {
    if (document.visibilityState === 'visible') autoCheck();
  }, Math.min(APP_UPDATE_CHECK_INTERVAL_MS, 10 * 60 * 1000));

  window.setTimeout(() => {
    if (document.visibilityState === 'visible') autoCheck();
  }, 5000);
}