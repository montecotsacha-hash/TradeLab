/**
 * Comportements « application native » pour la PWA TradeLab :
 * détection de plateforme et du mode autonome, invite d'installation
 * (beforeinstallprompt / appinstalled), retours haptiques, instructions
 * d'installation. Les fonctions de décision sont pures pour être testées.
 */

export type DevicePlatform = 'android' | 'ios' | 'desktop';
export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';
export type HapticKind = 'tap' | 'success' | 'error' | 'milestone';

export const INSTALL_SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;
const DISMISS_KEY = 'tradelab.installBannerDismissedAt';

export interface NativeSnapshot {
  platform: DevicePlatform;
  standalone: boolean;
  canPromptInstall: boolean;
  installed: boolean;
  dismissedAt: number | null;
}

export function detectPlatform(userAgent: string, maxTouchPoints = 0): DevicePlatform {
  const ua = userAgent.toLowerCase();
  if (ua.includes('android')) return 'android';
  if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) return 'ios';
  // iPadOS récent se présente comme un Mac avec écran tactile.
  if (ua.includes('macintosh') && maxTouchPoints > 1) return 'ios';
  return 'desktop';
}

export function isStandaloneFrom(input: {
  standaloneDisplay: boolean;
  minimalUiDisplay?: boolean;
  iosStandalone?: boolean;
  referrer?: string;
}): boolean {
  return Boolean(
    input.standaloneDisplay ||
      input.minimalUiDisplay ||
      input.iosStandalone ||
      (input.referrer ?? '').startsWith('android-app://'),
  );
}

/** L'application propose-t-elle l'installation sur l'accueil (bandeau compact) ? */
export function shouldOfferInstall(input: {
  platform: DevicePlatform;
  standalone: boolean;
  canPrompt: boolean;
  dismissedAt: number | null;
  now: number;
  snoozeMs?: number;
}): boolean {
  if (input.standalone) return false;
  const snooze = input.snoozeMs ?? INSTALL_SNOOZE_MS;
  if (input.dismissedAt !== null && input.now - input.dismissedAt >= 0 && input.now - input.dismissedAt < snooze) {
    return false;
  }
  // iOS n'émet pas beforeinstallprompt : on propose la procédure manuelle (Partager → écran d'accueil).
  if (input.platform === 'ios') return true;
  return input.canPrompt;
}

export function getInstallInstructions(platform: DevicePlatform, standalone: boolean): string {
  if (standalone) {
    return 'TradeLab est déjà installée et s’ouvre en plein écran, comme une application.';
  }
  if (platform === 'ios') {
    return 'Dans Safari, touchez le bouton Partager (carré avec une flèche), puis « Sur l’écran d’accueil » et « Ajouter ».';
  }
  if (platform === 'android') {
    return 'Dans Chrome, ouvrez le menu ⋮ puis touchez « Installer l’application » ou « Ajouter à l’écran d’accueil ».';
  }
  return 'Dans Chrome ou Edge, cliquez sur l’icône d’installation dans la barre d’adresse, ou ouvrez le menu ⋮ puis « Installer TradeLab » (fonction absente sur Firefox et Safari pour ordinateur).';
}

const HAPTIC_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  success: 16,
  error: [14, 45, 14],
  milestone: [18, 40, 24],
};

export function getHapticPattern(kind: HapticKind): number | number[] {
  return HAPTIC_PATTERNS[kind];
}

/** Décide si une vibration doit être émise (testable sans navigateur). */
export function canVibrate(input: { enabled: boolean; hasVibrate: boolean }): boolean {
  return input.enabled && input.hasVibrate;
}

interface TradeLabNativeBridge {
  openExternal?: (url: string) => void;
  saveTextFile?: (filename: string, mimeType: string, content: string) => boolean;
  downloadAndInstallApk?: (url: string, filename: string) => string;
  getAppVersion?: () => string;
}

interface CapacitorRuntime {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
}

export type ApkInstallStart = 'started' | 'permission_required' | 'error' | 'unsupported';

/** Pont JavaScript vers l'application Android (défini dans MainActivity.java). */
function getNativeBridge(): TradeLabNativeBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { TradeLabNative?: TradeLabNativeBridge }).TradeLabNative;
  return bridge && typeof bridge === 'object' ? bridge : null;
}

/** Vrai dans l'application Android (pont natif disponible). */
export function hasNativeBridge(): boolean {
  return getNativeBridge() !== null;
}

/**
 * Vrai dans l'application Android (pont natif ou moteur Capacitor), faux dans un
 * navigateur ou une PWA installée depuis le site.
 */
export function isNativeApp(): boolean {
  if (hasNativeBridge()) return true;
  if (typeof window === 'undefined') return false;
  const capacitor = (window as unknown as { Capacitor?: CapacitorRuntime }).Capacitor;
  if (!capacitor || typeof capacitor !== 'object') return false;
  try {
    if (typeof capacitor.isNativePlatform === 'function') return capacitor.isNativePlatform() === true;
    const platform = typeof capacitor.getPlatform === 'function' ? capacitor.getPlatform() : '';
    return Boolean(platform && platform !== 'web');
  } catch {
    return false;
  }
}

/** Version installée de l'APK Android (versionName), ou null hors application native. */
export function getNativeAppVersion(): string | null {
  const bridge = getNativeBridge();
  if (!bridge || typeof bridge.getAppVersion !== 'function') return null;
  try {
    const version = String(bridge.getAppVersion() ?? '').trim();
    return version.length > 0 ? version : null;
  } catch {
    return null;
  }
}

/** Ouvre une URL hors de l'application (navigateur système sur Android). */
export function openExternalUrl(url: string): 'native' | 'opened' | 'error' {
  const bridge = getNativeBridge();
  if (bridge && typeof bridge.openExternal === 'function') {
    try {
      bridge.openExternal(url);
      return 'native';
    } catch {
      // Le pont a échoué : on tente l'ouverture web ci-dessous.
    }
  }
  if (typeof document !== 'undefined') {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return 'opened';
  }
  return 'error';
}

/**
 * Télécharge l'APK de mise à jour dans l'application Android puis lance l'installateur.
 * « unsupported » indique un ancien APK sans cette fonction native.
 */
export function downloadAndInstallApk(url: string, filename: string): ApkInstallStart {
  const bridge = getNativeBridge();
  if (!bridge || typeof bridge.downloadAndInstallApk !== 'function') return 'unsupported';
  try {
    const result = bridge.downloadAndInstallApk(url, filename);
    if (result === 'started' || result === 'permission_required') return result;
    return 'error';
  } catch {
    return 'error';
  }
}

/** Enregistre un fichier texte sur l'appareil via le pont Android. */
export function saveTextFileToDevice(filename: string, mimeType: string, content: string): boolean {
  const bridge = getNativeBridge();
  if (!bridge || typeof bridge.saveTextFile !== 'function') return false;
  try {
    return bridge.saveTextFile(filename, mimeType, content) === true;
  } catch {
    return false;
  }
}

let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

export function isHapticsEnabled(): boolean {
  return hapticsEnabled;
}

/** Vibration courte (Android / navigateurs compatibles). Silencieuse ailleurs. */
export function haptic(kind: HapticKind = 'tap'): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  if (!canVibrate({ enabled: hapticsEnabled, hasVibrate: true })) return false;
  try {
    return navigator.vibrate(HAPTIC_PATTERNS[kind]);
  } catch {
    return false;
  }
}

// ── État runtime (invite d'installation) ────────────────────────────────────

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type Listener = () => void;

const listeners = new Set<Listener>();
let initialized = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedDuringSession = false;
let dismissedAt: number | null = null;
let snapshot: NativeSnapshot = {
  platform: 'desktop',
  standalone: false,
  canPromptInstall: false,
  installed: false,
  dismissedAt: null,
};

function readDismissedAt(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeDismissedAt(value: number | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) window.localStorage.removeItem(DISMISS_KEY);
    else window.localStorage.setItem(DISMISS_KEY, String(value));
  } catch {
    // Stockage local indisponible : le report reste en mémoire pour la session.
  }
}

function readStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneDisplay = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const minimalUiDisplay = window.matchMedia?.('(display-mode: minimal-ui)').matches ?? false;
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return isStandaloneFrom({ standaloneDisplay, minimalUiDisplay, iosStandalone, referrer: document.referrer });
}

function readPlatform(): DevicePlatform {
  if (typeof window === 'undefined') return 'desktop';
  return detectPlatform(window.navigator.userAgent ?? '', window.navigator.maxTouchPoints ?? 0);
}

function refreshSnapshot(partial: Partial<NativeSnapshot> = {}): void {
  const standalone = partial.standalone ?? readStandalone();
  const next: NativeSnapshot = {
    platform: partial.platform ?? readPlatform(),
    standalone,
    installed: standalone || (partial.installed ?? installedDuringSession),
    canPromptInstall: standalone ? false : (partial.canPromptInstall ?? Boolean(deferredPrompt)),
    dismissedAt: partial.dismissedAt !== undefined ? partial.dismissedAt : dismissedAt,
  };
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.displayMode = next.standalone ? 'standalone' : 'browser';
    root.dataset.platform = next.platform;
  }
  const changed =
    next.platform !== snapshot.platform ||
    next.standalone !== snapshot.standalone ||
    next.installed !== snapshot.installed ||
    next.canPromptInstall !== snapshot.canPromptInstall ||
    next.dismissedAt !== snapshot.dismissedAt;
  snapshot = next;
  if (changed) {
    for (const listener of listeners) listener();
  }
}

/** À appeler tôt (main.tsx) pour capter beforeinstallprompt avant le premier rendu. */
export function initNativeEnvironment(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  dismissedAt = readDismissedAt();
  refreshSnapshot();

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    installedDuringSession = false;
    refreshSnapshot({ canPromptInstall: true });
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installedDuringSession = true;
    dismissedAt = null;
    writeDismissedAt(null);
    refreshSnapshot({ installed: true, canPromptInstall: false, dismissedAt: null });
  });

  for (const query of ['(display-mode: standalone)', '(display-mode: minimal-ui)']) {
    try {
      window.matchMedia?.(query).addEventListener?.('change', () => refreshSnapshot());
    } catch {
      // Ancien navigateur : pas d'écouteur de mode d'affichage.
    }
  }
}

export function subscribeNative(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getNativeSnapshot(): NativeSnapshot {
  return snapshot;
}

/** Ouvre l'invite d'installation native du navigateur. */
export async function promptInstall(): Promise<InstallOutcome> {
  const prompt = deferredPrompt;
  if (!prompt) return 'unavailable';
  // L'événement ne peut être utilisé qu'une fois.
  deferredPrompt = null;
  refreshSnapshot({ canPromptInstall: false });
  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === 'accepted') {
      installedDuringSession = true;
      refreshSnapshot({ installed: true, canPromptInstall: false });
      return 'accepted';
    }
    return 'dismissed';
  } catch {
    return 'unavailable';
  }
}

/** Reporte le bandeau d'installation pendant 14 jours. */
export function dismissInstallBanner(now = Date.now()): void {
  dismissedAt = now;
  writeDismissedAt(now);
  refreshSnapshot({ dismissedAt: now });
}

/** Réinitialise le report (utile pour les tests ou un réglage « re-proposer »). */
export function resetInstallBannerDismissal(): void {
  dismissedAt = null;
  writeDismissedAt(null);
  refreshSnapshot({ dismissedAt: null });
}

/** Réservé aux tests : remet l'état runtime à zéro. */
export function __resetNativeStateForTests(): void {
  initialized = false;
  deferredPrompt = null;
  installedDuringSession = false;
  dismissedAt = null;
  hapticsEnabled = true;
  snapshot = { platform: 'desktop', standalone: false, canPromptInstall: false, installed: false, dismissedAt: null };
  listeners.clear();
}
