import { registerSW } from 'virtual:pwa-register';
import { isNativeApp } from './native';
import { createPwaStore, PWA_UPDATE_CHECK_INTERVAL_MS, shouldAutoCheck, type PwaState } from './pwaCore';

/**
 * Cycle de vie du service worker : enregistrement, détection d'une nouvelle
 * version en attente, activation à la demande (« Redémarrer ») et préparation hors ligne.
 *
 * Le service worker fonctionne en mode « prompt » : une nouvelle version reste en
 * attente tant que l'utilisateur ne l'a pas appliquée. `checkForUpdate` ne signale
 * donc une mise à jour que lorsqu'un worker est réellement en attente, et
 * `applyPwaUpdate` attend le changement de contrôleur avant de recharger pour
 * garantir que la nouvelle version est bien servie.
 *
 * Dans l'application Android, le service worker est désactivé : l'APK embarque déjà
 * l'application et se met à jour via l'installateur système.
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

/** Nettoie les restes d'un ancien service worker ou de caches PWA dans l'application native. */
async function cleanupNativeWebCaches(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  let hadStaleState = Boolean(navigator.serviceWorker.controller);
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    if (registrations.length > 0) hadStaleState = true;
    await Promise.all(registrations.map((reg) => reg.unregister()));
  } catch {
    // API indisponible : rien à nettoyer.
  }
  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      if (keys.length > 0) hadStaleState = true;
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch {
    // Cache Storage indisponible.
  }
  if (!hadStaleState) return;
  // Une seule recharge par session pour éviter toute boucle.
  try {
    const key = 'tradelab.nativeCacheCleanup';
    if (window.sessionStorage.getItem(key) === 'done') return;
    window.sessionStorage.setItem(key, 'done');
  } catch {
    return;
  }
  window.location.reload();
}

export function initPwa(): void {
  if (initStarted) return;
  initStarted = true;
  if (typeof window === 'undefined') return;
  if (isNativeApp()) {
    void cleanupNativeWebCaches();
    return;
  }
  if (!('serviceWorker' in navigator)) return;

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

/** Attend qu'un worker en cours d'installation termine son installation (ou échoue). */
function waitForInstalledWorker(worker: ServiceWorker, timeoutMs = 20000): Promise<ServiceWorkerState> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      worker.removeEventListener('statechange', onChange);
      window.clearTimeout(timer);
      resolve(worker.state);
    };
    const onChange = () => {
      if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') finish();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    worker.addEventListener('statechange', onChange);
    onChange();
    if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') finish();
  });
}

/** Attend l'apparition du worker en attente dans l'enregistrement (quelques ms après « installed »). */
function waitForWaitingWorker(reg: ServiceWorkerRegistration, timeoutMs = 2000): Promise<ServiceWorker | null> {
  if (reg.waiting) return Promise.resolve(reg.waiting);
  return new Promise((resolve) => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      if (reg.waiting) {
        window.clearInterval(timer);
        resolve(reg.waiting);
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        window.clearInterval(timer);
        resolve(null);
      }
    }, 80);
  });
}

/** Demande au navigateur de vérifier le service worker et signale une version réellement en attente. */
export async function checkForUpdate(options: { silent?: boolean } = {}): Promise<PwaCheckResult> {
  void options;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || isNativeApp()) return 'unsupported';
  let reg = registration;
  if (!reg) {
    try {
      reg = (await navigator.serviceWorker.getRegistration()) ?? null;
    } catch {
      return 'unsupported';
    }
  }
  if (!reg) return 'unsupported';
  registration = reg;
  store.markRegistered();

  // Un worker était déjà en attente avant la vérification.
  if (reg.waiting) {
    store.setCheckedAt(Date.now());
    store.markNeedRefresh();
    return 'update';
  }

  let installing: ServiceWorker | null = null;
  const onUpdateFound = () => {
    installing = reg?.installing ?? null;
  };
  reg.addEventListener('updatefound', onUpdateFound);
  try {
    await reg.update();
  } catch {
    reg.removeEventListener('updatefound', onUpdateFound);
    return 'offline';
  }
  installing = installing ?? reg.installing;

  if (installing) {
    const state = await waitForInstalledWorker(installing);
    reg.removeEventListener('updatefound', onUpdateFound);
    if (state === 'installed') {
      const waiting = await waitForWaitingWorker(reg);
      store.setCheckedAt(Date.now());
      if (waiting) {
        store.markNeedRefresh();
        return 'update';
      }
    }
  } else {
    reg.removeEventListener('updatefound', onUpdateFound);
  }
  store.setCheckedAt(Date.now());
  return 'current';
}

/**
 * Active la nouvelle version : demande au service worker en attente de prendre
 * la main (SKIP_WAITING), attend le changement de contrôleur, puis recharge.
 * S'il n'y a aucun worker en attente, recharge simplement pour récupérer la
 * dernière version servie par le réseau.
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
      if (reg?.installing) await waitForInstalledWorker(reg.installing);
      const waiting = reg?.waiting ?? null;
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
          const timer = window.setTimeout(finish, 4000);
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
