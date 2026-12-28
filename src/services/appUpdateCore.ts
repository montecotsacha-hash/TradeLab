/** État pur de la détection d'une nouvelle version TradeLab publiée sur GitHub. */

export const APP_UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

export interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  content_type?: string;
  size?: number;
}

export interface GitHubRelease {
  tag_name: string;
  name?: string | null;
  body?: string | null;
  published_at?: string | null;
  html_url?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GitHubReleaseAsset[];
}

export interface AppUpdateInfo {
  version: string;
  tag: string;
  name: string;
  notes: string;
  publishedAt: string | null;
  apkUrl: string | null;
  downloadUrl: string;
}

export type ApkInstallStatus = 'idle' | 'downloading' | 'installing' | 'permission_required' | 'failed';

export interface AppUpdateState {
  checking: boolean;
  available: boolean;
  info: AppUpdateInfo | null;
  dismissed: boolean;
  lastCheckedAt: number | null;
  error: string | null;
  installStatus: ApkInstallStatus;
  installMessage: string | null;
}

/** Retire un éventuel préfixe « v » et les espaces autour du tag. */
export function normalizeVersionTag(tag: string): string {
  return String(tag ?? '').trim().replace(/^v/i, '').trim();
}

/** Extrait les parties numériques d'une version (1.2.3 → [1, 2, 3]). */
export function parseVersionParts(version: string): number[] {
  const cleaned = normalizeVersionTag(version);
  const match = cleaned.match(/^(\d+(?:\.\d+)*)(.*)$/);
  const core = match ? match[1] : cleaned;
  return core
    .split('.')
    .map((part) => {
      const n = Number(part);
      return Number.isFinite(n) ? n : 0;
    });
}

/** Compare deux versions. Renvoie -1, 0 ou 1. */
export function compareVersions(a: string, b: string): number {
  const pa = parseVersionParts(a);
  const pb = parseVersionParts(b);
  const length = Math.max(pa.length, pb.length);
  for (let i = 0; i < length; i += 1) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** Indique si la version distante est plus récente que la version locale. */
export function isNewerVersion(latest: string, current: string): boolean {
  return compareVersions(latest, current) > 0;
}

/**
 * Version réellement installée : celle de l'APK Android si elle est fournie par le
 * natif, sinon la version du bundle web. Évite de redemander une mise à jour déjà
 * installée quand le bundle web venait d'un ancien cache.
 */
export function resolveInstalledVersion(
  nativeVersion: string | null | undefined,
  webVersion: string,
): string {
  const normalized = normalizeVersionTag(nativeVersion ?? '');
  if (/^\d+(?:\.\d+)*$/.test(normalized)) return normalized;
  return normalizeVersionTag(webVersion);
}

/** Trouve l'asset APK dans une release (le premier fichier .apk). */
export function findApkAsset(release: GitHubRelease): GitHubReleaseAsset | null {
  const assets = release?.assets ?? [];
  return assets.find((asset) => /\.apk$/i.test(asset?.name ?? '')) ?? null;
}

/** Construit les informations exploitables d'une release GitHub. */
export function buildUpdateInfo(release: GitHubRelease): AppUpdateInfo {
  const version = normalizeVersionTag(release?.tag_name ?? '');
  const apk = findApkAsset(release);
  const tag = release?.tag_name ?? version;
  const downloadUrl =
    release?.html_url ??
    `https://github.com/montecotsacha-hash/TradeLab/releases/tag/${tag}`;
  return {
    version,
    tag,
    name: release?.name ?? tag,
    notes: release?.body ?? '',
    publishedAt: release?.published_at ?? null,
    apkUrl: apk?.browser_download_url ?? null,
    downloadUrl,
  };
}

/** Choisit la première release stable (ni brouillon, ni pré-release) avec un tag lisible. */
export function pickLatestRelease(releases: GitHubRelease[] | null | undefined): GitHubRelease | null {
  if (!Array.isArray(releases)) return null;
  for (const release of releases) {
    if (!release || typeof release.tag_name !== 'string') continue;
    if (release.draft === true || release.prerelease === true) continue;
    const version = normalizeVersionTag(release.tag_name);
    if (!/^\d+(?:\.\d+)*/.test(version)) continue;
    return release;
  }
  return null;
}

/** Espace les vérifications automatiques de release. */
export function shouldCheckUpdate(
  lastCheckedAt: number | null,
  now: number,
  intervalMs = APP_UPDATE_CHECK_INTERVAL_MS,
): boolean {
  return lastCheckedAt === null || now - lastCheckedAt >= intervalMs;
}

export function createAppUpdateStore(initial?: Partial<AppUpdateState>) {
  let state: AppUpdateState = {
    checking: false,
    available: false,
    info: null,
    dismissed: false,
    lastCheckedAt: null,
    error: null,
    installStatus: 'idle',
    installMessage: null,
    ...initial,
  };
  const listeners = new Set<() => void>();
  const emit = () => {
    for (const listener of listeners) listener();
  };
  const update = (patch: Partial<AppUpdateState>) => {
    const next = { ...state, ...patch };
    const changed = (Object.keys(next) as (keyof AppUpdateState)[]).some(
      (key) => next[key] !== state[key],
    );
    if (!changed) return;
    state = next;
    emit();
  };

  return {
    getSnapshot: (): AppUpdateState => state,
    subscribe: (listener: () => void): (() => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    markChecking: () => update({ checking: true, error: null }),
    markAvailable: (info: AppUpdateInfo) => update({ checking: false, available: true, info, dismissed: false, error: null }),
    markUpToDate: () => update({ checking: false, available: false, error: null }),
    markError: (message: string) => update({ checking: false, error: message }),
    setCheckedAt: (now: number) => update({ lastCheckedAt: now }),
    dismiss: () => update({ dismissed: true }),
    setInstallStatus: (status: ApkInstallStatus, message: string | null = null) =>
      update({ installStatus: status, installMessage: message }),
    reset: () =>
      update({
        checking: false,
        available: false,
        info: null,
        dismissed: false,
        error: null,
        installStatus: 'idle',
        installMessage: null,
      }),
  };
}

export type AppUpdateStore = ReturnType<typeof createAppUpdateStore>;