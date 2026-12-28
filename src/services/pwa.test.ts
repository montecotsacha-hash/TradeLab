import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  __resetPwaForTests,
  __setRegistrationForTests,
  applyPwaUpdate,
  checkForUpdate,
  getPwaSnapshot,
} from './pwa';

type Listener = () => void;

function createEventHub() {
  const listeners = new Map<string, Set<Listener>>();
  return {
    addEventListener: (type: string, listener: Listener) => {
      const set = listeners.get(type) ?? new Set<Listener>();
      set.add(listener);
      listeners.set(type, set);
    },
    removeEventListener: (type: string, listener: Listener) => {
      listeners.get(type)?.delete(listener);
    },
    emit: (type: string) => {
      for (const listener of [...(listeners.get(type) ?? [])]) listener();
    },
    count: (type: string) => listeners.get(type)?.size ?? 0,
  };
}

function createWorker(options: { onMessage?: (message: unknown) => void } = {}) {
  const hub = createEventHub();
  return {
    state: 'installed' as ServiceWorkerState,
    postMessage: vi.fn((message: unknown) => options.onMessage?.(message)),
    addEventListener: hub.addEventListener,
    removeEventListener: hub.removeEventListener,
    emit: (type: string) => hub.emit(type),
  };
}

function createRegistration(
  options: { waiting?: ReturnType<typeof createWorker> | null; installing?: ReturnType<typeof createWorker> | null } = {},
) {
  const hub = createEventHub();
  return {
    waiting: options.waiting ?? null,
    installing: options.installing ?? null,
    active: null,
    addEventListener: hub.addEventListener,
    removeEventListener: hub.removeEventListener,
    update: vi.fn(async () => {}),
  };
}

function asRegistration(reg: ReturnType<typeof createRegistration>): ServiceWorkerRegistration {
  return reg as unknown as ServiceWorkerRegistration;
}

let reload: ReturnType<typeof vi.fn>;
let swHub: ReturnType<typeof createEventHub>;

function installBrowserMocks() {
  reload = vi.fn();
  swHub = createEventHub();
  vi.stubGlobal('window', {
    setTimeout: (...args: Parameters<typeof setTimeout>) => setTimeout(...args),
    clearTimeout: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
    setInterval: (...args: Parameters<typeof setInterval>) => setInterval(...args),
    clearInterval: (id: ReturnType<typeof setInterval>) => clearInterval(id),
    location: { reload },
  });
  vi.stubGlobal('navigator', {
    onLine: true,
    serviceWorker: {
      addEventListener: swHub.addEventListener,
      removeEventListener: swHub.removeEventListener,
      getRegistration: vi.fn(async () => undefined),
    },
  });
}

describe('Mise à jour PWA', () => {
  beforeEach(() => {
    installBrowserMocks();
    __resetPwaForTests();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    __resetPwaForTests();
  });

  it('signale une mise à jour quand un worker attend déjà, sans réveiller le réseau', async () => {
    const reg = createRegistration({ waiting: createWorker() });
    __setRegistrationForTests(asRegistration(reg));

    expect(await checkForUpdate()).toBe('update');
    expect(reg.update).not.toHaveBeenCalled();
    expect(getPwaSnapshot()).toMatchObject({ needRefresh: true, applying: false });
    expect(getPwaSnapshot().lastCheckedAt).not.toBeNull();
  });

  it('retire le bandeau quand la vérification ne trouve aucun worker en attente', async () => {
    __setRegistrationForTests(asRegistration(createRegistration({ waiting: createWorker() })));
    await checkForUpdate();
    expect(getPwaSnapshot().needRefresh).toBe(true);

    const reg = createRegistration();
    __setRegistrationForTests(asRegistration(reg));
    expect(await checkForUpdate()).toBe('current');
    expect(reg.update).toHaveBeenCalledTimes(1);
    expect(getPwaSnapshot().needRefresh).toBe(false);
  });

  it('ne date pas une vérification en échec et distingue le hors-ligne', async () => {
    const reg = createRegistration();
    reg.update.mockRejectedValueOnce(new Error('réseau'));
    __setRegistrationForTests(asRegistration(reg));

    expect(await checkForUpdate()).toBe('error');
    expect(getPwaSnapshot().lastCheckedAt).toBeNull();

    Object.assign(navigator, { onLine: false });
    reg.update.mockRejectedValueOnce(new Error('réseau'));
    expect(await checkForUpdate()).toBe('offline');
    expect(getPwaSnapshot().lastCheckedAt).toBeNull();
  });

  it('recharge une seule fois après le changement de contrôleur', async () => {
    const waiting = createWorker({
      onMessage: (message) => {
        if ((message as { type?: string }).type === 'SKIP_WAITING') swHub.emit('controllerchange');
      },
    });
    __setRegistrationForTests(asRegistration(createRegistration({ waiting })));

    expect(await applyPwaUpdate()).toBe('reloading');
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reload).toHaveBeenCalledTimes(1);
    expect(swHub.count('controllerchange')).toBe(0);
    expect(getPwaSnapshot().applying).toBe(true);
  });

  it('recharge si le worker en attente s’active sans événement controllerchange', async () => {
    vi.useFakeTimers();
    const waiting = createWorker();
    __setRegistrationForTests(asRegistration(createRegistration({ waiting })));
    await checkForUpdate();

    const promise = applyPwaUpdate();
    await vi.advanceTimersByTimeAsync(0);
    waiting.state = 'activated';
    waiting.emit('statechange');
    await vi.advanceTimersByTimeAsync(200);

    expect(await promise).toBe('reloading');
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reload).toHaveBeenCalledTimes(1);
    expect(getPwaSnapshot().applying).toBe(true);
  });

  it('recharge une seule fois si controllerchange arrive pendant le délai d’activation', async () => {
    vi.useFakeTimers();
    const waiting = createWorker();
    __setRegistrationForTests(asRegistration(createRegistration({ waiting })));
    await checkForUpdate();

    const promise = applyPwaUpdate();
    await vi.advanceTimersByTimeAsync(0);
    waiting.state = 'activated';
    waiting.emit('statechange');
    await vi.advanceTimersByTimeAsync(50);
    swHub.emit('controllerchange');
    await vi.advanceTimersByTimeAsync(300);

    expect(await promise).toBe('reloading');
    expect(reload).toHaveBeenCalledTimes(1);
    expect(swHub.count('controllerchange')).toBe(0);
  });

  it('ne recharge pas et garde le bandeau si le worker ne prend pas la main', async () => {
    vi.useFakeTimers();
    const waiting = createWorker();
    __setRegistrationForTests(asRegistration(createRegistration({ waiting })));
    await checkForUpdate();

    const promise = applyPwaUpdate();
    await vi.advanceTimersByTimeAsync(5_000);

    expect(await promise).toBe('error');
    expect(reload).not.toHaveBeenCalled();
    expect(swHub.count('controllerchange')).toBe(0);
    expect(getPwaSnapshot()).toMatchObject({ applying: false, needRefresh: true });
  });

  it('indique « déjà à jour » sans recharger quand plus aucun worker n’attend', async () => {
    __setRegistrationForTests(asRegistration(createRegistration({ waiting: createWorker() })));
    await checkForUpdate();

    const reg = createRegistration();
    __setRegistrationForTests(asRegistration(reg));
    expect(await applyPwaUpdate()).toBe('up-to-date');
    expect(reg.update).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();
    expect(getPwaSnapshot()).toMatchObject({ applying: false, needRefresh: false });
  });

  it('signale une erreur sans mentir « à jour » si la revérification échoue hors ligne', async () => {
    __setRegistrationForTests(asRegistration(createRegistration({ waiting: createWorker() })));
    await checkForUpdate();

    const reg = createRegistration();
    reg.update.mockRejectedValueOnce(new Error('réseau'));
    Object.assign(navigator, { onLine: false });
    __setRegistrationForTests(asRegistration(reg));

    expect(await applyPwaUpdate()).toBe('error');
    expect(reload).not.toHaveBeenCalled();
    expect(getPwaSnapshot()).toMatchObject({ applying: false, needRefresh: true });
  });
});
