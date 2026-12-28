/** État pur de la mise à jour PWA (testable sans service worker). */

export interface PwaState {
  registered: boolean;
  needRefresh: boolean;
  offlineReady: boolean;
  lastCheckedAt: number | null;
  /** Vrai pendant l'activation de la nouvelle version (bouton « Redémarrer » désactivé). */
  applying: boolean;
}

// Vérification automatique rapprochée : un bandeau de mise à jour doit apparaître
// rapidement quand l'application reste ouverte ou revient au premier plan.
export const PWA_UPDATE_CHECK_INTERVAL_MS = 5 * 60 * 1000;

export function createPwaStore(initial?: Partial<PwaState>) {
  let state: PwaState = {
    registered: false,
    needRefresh: false,
    offlineReady: false,
    lastCheckedAt: null,
    applying: false,
    ...initial,
  };
  const listeners = new Set<() => void>();
  const emit = () => {
    for (const listener of listeners) listener();
  };
  const update = (patch: Partial<PwaState>) => {
    const next = { ...state, ...patch };
    const changed = (Object.keys(next) as (keyof PwaState)[]).some((key) => next[key] !== state[key]);
    if (!changed) return;
    state = next;
    emit();
  };

  return {
    getSnapshot: (): PwaState => state,
    subscribe: (listener: () => void): (() => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    markRegistered: () => update({ registered: true }),
    markNeedRefresh: () => update({ needRefresh: true }),
    clearNeedRefresh: () => update({ needRefresh: false }),
    markOfflineReady: () => update({ offlineReady: true }),
    consumeOfflineReady: () => update({ offlineReady: false }),
    setCheckedAt: (now: number) => update({ lastCheckedAt: now }),
    setApplying: (applying: boolean) => update({ applying }),
  };
}

export type PwaStore = ReturnType<typeof createPwaStore>;

/** Évite d'interroger le serveur à chaque retour au premier plan. */
export function shouldAutoCheck(lastCheckedAt: number | null, now: number, intervalMs = PWA_UPDATE_CHECK_INTERVAL_MS): boolean {
  return lastCheckedAt === null || now - lastCheckedAt >= intervalMs;
}
