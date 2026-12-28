import { isNativeApp } from './native';
import { createPwaStore, PWA_UPDATE_CHECK_INTERVAL_MS, shouldAutoCheck, type PwaState } from './pwaCore';

/**
 * Cycle de vie du service worker : enregistrement, détection d'une nouvelle
 * version en attente, activation à la demande (« Redémarrer ») et préparation hors ligne.
 *
 * Le service worker fonctionne en mode « prompt » : une nouvelle version reste en
 * attente tant que l'utilisateur ne l'a pas appliquée. Une seule source de vérité :
 * `registration.waiting`. Le bandeau n'est affiché que si un worker attend réellement,
 * et il est retiré dès qu'une vérification prouve qu'aucun worker n'attend.
 *
 * Un seul propriétaire du rechargement : Workbox ne recharge pas de son côté
 * (`onNeedReload` neutre) ; `applyPwaUpdate` recharge uniquement après un vrai
 * changement de contrôleur, jamais sur un échec ou un délai dépassé.
 *
 * Dans l'application Android, le service worker est désactivé : l'APK embarque déjà
 * l'application et se met à jour via l'installateur système.
 */

export type PwaCheckResult = 'update' | 'current' | 'offline' | 'error' | 'unsupported';
export type PwaApplyResult = 'reloading' | 'up-to-date' | 'error' | 'unsupported';

const WORKER_STATE_TIMEOUT_MS = 20_000;
const WAITING_POLL_TIMEOUT_MS = 2_000;
const CONTROLLER_TIMEOUT_MS = 5_000;

let store = createPwaStore();
let registration: ServiceWorkerRegistration | null = null;
let initStarted = false;
/** Envoie SKIP_WAITING au worker en attente via l'API officielle de vite-plugin-pwa. */
let requestSkipWaiting: (() => void) | null = null;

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

  // Import différé : le module virtuel n'est chargé que dans le navigateur.
  void import('virtual:pwa-register')
    .then(({ registerSW }) => {
      const updateServiceWorker = registerSW({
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
        // Workbox ne recharge pas lui-même : applyPwaUpdate pilote le rechargement.
        onNeedReload() {},
      });
      requestSkipWaiting = () => {
        void updateServiceWorker(true);
      };
    })
    .catch(() => {
      // Navigateur sans support du service worker.
    });

  const autoCheck = (force = false) => {
    if (document.visibilityState !== 'visible') return;
    if (!force && !shouldAutoCheck(store.getSnapshot().lastCheckedAt, Date.now())) return;
    void checkForUpdate();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') autoCheck();
  });
  // Retour du réseau : on revérifie tout de suite, même si la dernière tentative a échoué.
  window.addEventListener('online', () => autoCheck(true));
  // Le minuteur bat toutes les minutes ; shouldAutoCheck espace les vérifications réelles
  // de PWA_UPDATE_CHECK_INTERVAL_MS (sans doublement de la période dû à la dérive du minuteur).
  window.setInterval(() => autoCheck(), Math.min(PWA_UPDATE_CHECK_INTERVAL_MS, 60 * 1000));
}

/** Attend qu'un worker en cours d'installation termine son installation (ou échoue). */
function waitForSettledWorker(worker: ServiceWorker, timeoutMs = WORKER_STATE_TIMEOUT_MS): Promise<ServiceWorkerState> {
  return new Promise((resolve) => {
    if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') {
      resolve(worker.state);
      return;
    }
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
  });
}

/** Attend l'apparition du worker en attente dans l'enregistrement (quelques ms après « installed »). */
function waitForWaitingWorker(reg: ServiceWorkerRegistration, timeoutMs = WAITING_POLL_TIMEOUT_MS): Promise<ServiceWorker | null> {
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

async function ensureRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (registration) return registration;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const existing = (await navigator.serviceWorker.getRegistration()) ?? null;
    if (existing) {
      registration = existing;
      store.markRegistered();
    }
    return existing;
  } catch {
    return null;
  }
}

/** Renvoie le worker en attente, en attendant la fin d'une installation en cours si besoin. */
async function resolveWaitingWorker(reg: ServiceWorkerRegistration): Promise<ServiceWorker | null> {
  if (reg.waiting) return reg.waiting;
  const installing = reg.installing ?? null;
  if (!installing) return null;
  const state = await waitForSettledWorker(installing);
  if (state !== 'installed') return reg.waiting ?? null;
  return waitForWaitingWorker(reg);
}

/**
 * Demande au navigateur de vérifier le service worker.
 * - « update » : un worker attend réellement (bandeau affiché) ;
 * - « current » : aucun worker n'attend (bandeau retiré s'il était affiché) ;
 * - « offline » / « error » : vérification impossible, état du bandeau inchangé et
 *   vérification non datée pour pouvoir réessayer dès le retour du réseau.
 */
export async function checkForUpdate(): Promise<PwaCheckResult> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || isNativeApp()) return 'unsupported';
  const reg = await ensureRegistration();
  if (!reg) return 'unsupported';

  // Un worker était déjà en attente (ou termine son installation) avant la vérification.
  const alreadyWaiting = await resolveWaitingWorker(reg);
  if (alreadyWaiting) {
    store.setCheckedAt(Date.now());
    store.markNeedRefresh();
    return 'update';
  }

  let found: ServiceWorker | null = null;
  const onUpdateFound = () => {
    found = reg.installing ?? null;
  };
  reg.addEventListener('updatefound', onUpdateFound);
  try {
    await reg.update();
  } catch {
    reg.removeEventListener('updatefound', onUpdateFound);
    return typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error';
  }

  const installing = found ?? reg.installing ?? null;
  if (installing) {
    const state = await waitForSettledWorker(installing);
    reg.removeEventListener('updatefound', onUpdateFound);
    if (state === 'installed') {
      const waiting = await waitForWaitingWorker(reg);
      if (waiting) {
        store.setCheckedAt(Date.now());
        store.markNeedRefresh();
        return 'update';
      }
    }
  } else {
    reg.removeEventListener('updatefound', onUpdateFound);
  }

  // Aucun worker n'attend : la version en ligne est déjà celle qui tourne.
  store.setCheckedAt(Date.now());
  store.clearNeedRefresh();
  return 'current';
}

/**
 * Active la nouvelle version : demande au service worker en attente de prendre
 * la main (SKIP_WAITING envoyé directement au worker ET via l'API Workbox), puis
 * recharge une seule fois dès que le changement de contrôleur est signalé ou, à
 * défaut, dès que le worker en attente est réellement activé. Si aucun worker
 * n'attend réellement, ne recharge pas : retire simplement le bandeau et indique
 * que l'application est déjà à jour. En cas d'échec (réseau ou worker qui ne
 * répond pas), le bandeau reste affiché et aucun rechargement n'a lieu.
 */
export async function applyPwaUpdate(): Promise<PwaApplyResult> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || isNativeApp()) return 'unsupported';
  if (store.getSnapshot().applying) return 'reloading';
  store.setApplying(true);

  try {
    const reg = await ensureRegistration();
    if (!reg) {
      store.setApplying(false);
      return 'unsupported';
    }

    let waiting = await resolveWaitingWorker(reg);
    if (!waiting) {
      // Le bandeau vient peut-être d'une vérification obsolète : on revérifie une dernière fois.
      const result = await checkForUpdate();
      if (result === 'current') {
        store.clearNeedRefresh();
        store.setApplying(false);
        return 'up-to-date';
      }
      if (result !== 'update') {
        store.setApplying(false);
        return 'error';
      }
      waiting = await resolveWaitingWorker(reg);
      if (!waiting) {
        store.setApplying(false);
        return 'error';
      }
    }

    const switched = await new Promise<boolean>((resolve) => {
      let settled = false;
      let graceTimer: number | null = null;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
        waiting.removeEventListener('statechange', onWaitingStateChange);
        window.clearTimeout(timer);
        if (graceTimer !== null) window.clearTimeout(graceTimer);
        resolve(ok);
      };
      const onControllerChange = () => finish(true);
      // Certains navigateurs n'émettent pas controllerchange : l'activation réelle du
      // worker en attente prouve que la nouvelle version a pris la main. On laisse un
      // court délai pour privilégier controllerchange et ne recharger qu'une fois.
      const onWaitingStateChange = () => {
        if (settled || graceTimer !== null || waiting.state !== 'activated') return;
        graceTimer = window.setTimeout(() => finish(true), 150);
      };
      const timer = window.setTimeout(() => finish(false), CONTROLLER_TIMEOUT_MS);
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      waiting.addEventListener('statechange', onWaitingStateChange);
      try {
        // Message direct au worker (indépendant de Workbox) puis API officielle :
        // les deux sont idempotents et garantissent la réception de SKIP_WAITING.
        waiting.postMessage({ type: 'SKIP_WAITING' });
        if (requestSkipWaiting) requestSkipWaiting();
      } catch {
        finish(false);
      }
    });

    if (!switched) {
      // Le nouveau worker n'a pas pris la main : on ne recharge pas à vide.
      store.setApplying(false);
      return 'error';
    }
    window.location.reload();
    return 'reloading';
  } catch {
    store.setApplying(false);
    return 'error';
  }
}

/** Marque le message « prêt hors ligne » comme affiché. */
export function acknowledgeOfflineReady(): void {
  store.consumeOfflineReady();
}

export function __setRegistrationForTests(reg: ServiceWorkerRegistration | null): void {
  registration = reg;
}

export function __resetPwaForTests(): void {
  initStarted = false;
  registration = null;
  requestSkipWaiting = null;
  store = createPwaStore();
}
