import { registerSW } from 'virtual:pwa-register';
import { createPwaStore, PWA_UPDATE_CHECK_INTERVAL_MS, shouldAutoCheck, type PwaState } from './pwaCore';

/**
 * Cycle de vie du service worker : enregistrement, détection d'une nouvelle
 * version, activation à la demande (« Redémarrer ») et préparation hors ligne.
 */

export type PwaCheckResult = 'update' | 'current' | 'offline' | 'unsupported';

let store = createPwaStore();
let registration: ServiceWorkerRegistration | null = null;
let initStarted = false;
let updateApplied = false;

export function subscribePwa(listener: () => void): () => void {
  return store.subscribe(listener);
}

export function getPwaSnapshot(): PwaState {
  return store.getSnapshot();
}

export function initPwa(): void {
  if (initStarted) return;
  initStarted = true;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  try {
    registerSW({
      immediate: true,
      onNeedRefresh() {
        store.markNeedRefresh();
      },
      onOfflineReady() {
        store.markOfflineReady();
      },
      onRegisteredSW(_swUrl, swRegistration) {
        registration = swRegistration ?? null;
        store.markRegistered();
      },
      onRegisterError() {
        // Le site reste utilisable en ligne ; aucune erreur bloquante à afficher.
      },
    });
  } catch {
    // Navigateur sans support du service worker.
  }

  const autoCheck = () => {
    if (document.visibilityState !== 'visible' || !registration) return;
    if (!shouldAutoCheck(store.getSnapshot().lastCheckedAt, Date.now())) return;
    void checkForUpdate({ silent: true });
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') autoCheck();
  });
  window.setInterval(() => {
    if (document.visibilityState === 'visible') autoCheck();
  }, Math.min(PWA_UPDATE_CHECK_INTERVAL_MS, 5 * 60 * 1000));
}

/**
 * Après reg.update(), le nouveau service worker s'installe de façon asynchrone.
 * On attend qu'il soit « installed » (donc en attente) avant de conclure.
 */
function waitForInstallingWorker(reg: ServiceWorkerRegistration, timeoutMs = 6000): Promise<void> {
  const worker = reg.installing;
  if (!worker) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      worker.removeEventListener('statechange', onChange);
      window.clearTimeout(timer);
      resolve();
    };
    const onChange = () => {
      if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') finish();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    worker.addEventListener('statechange', onChange);
    onChange();
  });
}

/** Demande au navigateur de vérifier le service worker et signale une version en attente. */
export async function checkForUpdate(options: { silent?: boolean } = {}): Promise<PwaCheckResult> {
  void options;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return 'unsupported';
  let reg = registration;
  if (!reg) {
    try {
      reg = (await navigator.serviceWorker.getRegistration()) ?? null;
    } catch {
      return 'unsupported';
    }
  }
  if (!reg) return 'unsupported';
  try {
    await reg.update();
  } catch {
    return 'offline';
  }
  if (reg.installing) await waitForInstallingWorker(reg);
  registration = reg;
  store.markRegistered();
  store.setCheckedAt(Date.now());
  if (store.getSnapshot().needRefresh || reg.waiting) {
    store.markNeedRefresh();
    return 'update';
  }
  return 'current';
}

/**
 * Active la nouvelle version : demande au service worker en attente de prendre
 * la main (SKIP_WAITING), attend le changement de contrôleur, puis recharge.
 * Recharge aussi si aucun worker n'est en attente (version déjà activée).
 */
export async function applyPwaUpdate(): Promise<void> {
  if (typeof window === 'undefined' || updateApplied) return;
  updateApplied = true;
  try {
    if ('serviceWorker' in navigator) {
      let reg = registration;
      if (!reg) {
        try {
          reg = (await navigator.serviceWorker.getRegistration()) ?? null;
        } catch {
          reg = null;
        }
      }
      if (reg?.installing) await waitForInstallingWorker(reg);
      const waiting = reg?.waiting;
      if (waiting) {
        await new Promise<void>((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            navigator.serviceWorker.removeEventListener('controllerchange', finish);
            window.clearTimeout(timer);
            resolve();
          };
          const timer = window.setTimeout(finish, 2500);
          navigator.serviceWorker.addEventListener('controllerchange', finish);
          try {
            waiting.postMessage({ type: 'SKIP_WAITING' });
          } catch {
            finish();
          }
        });
      }
    }
  } finally {
    window.location.reload();
  }
}

export function markOfflineToastShown(): void {
  store.consumeOfflineReady();
}

export function __setRegistrationForTests(reg: ServiceWorkerRegistration | null): void {
  registration = reg;
}

export function __resetPwaForTests(): void {
  initStarted = false;
  updateApplied = false;
  registration = null;
  store = createPwaStore();
}
