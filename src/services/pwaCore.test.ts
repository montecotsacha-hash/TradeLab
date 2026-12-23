import { describe, expect, it, vi } from 'vitest';
import { PWA_UPDATE_CHECK_INTERVAL_MS, createPwaStore, shouldAutoCheck } from './pwaCore';

describe('État de mise à jour PWA', () => {
  it('enregistre le service worker, une version en attente et le mode hors ligne', () => {
    const store = createPwaStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    expect(store.getSnapshot()).toEqual({ registered: false, needRefresh: false, offlineReady: false, lastCheckedAt: null });
    store.markRegistered();
    expect(store.getSnapshot().registered).toBe(true);
    store.markOfflineReady();
    expect(store.getSnapshot().offlineReady).toBe(true);
    store.markNeedRefresh();
    expect(store.getSnapshot().needRefresh).toBe(true);
    expect(listener).toHaveBeenCalledTimes(3);

    // Les signaux répétés ne relancent pas les abonnés.
    store.markNeedRefresh();
    store.markRegistered();
    expect(listener).toHaveBeenCalledTimes(3);

    store.consumeOfflineReady();
    expect(store.getSnapshot().offlineReady).toBe(false);
    store.setCheckedAt(1234);
    expect(store.getSnapshot().lastCheckedAt).toBe(1234);

    unsubscribe();
    store.setCheckedAt(5678);
    expect(listener).toHaveBeenCalledTimes(5);
  });

  it('espace les vérifications automatiques de mise à jour', () => {
    expect(shouldAutoCheck(null, 1_000)).toBe(true);
    expect(shouldAutoCheck(1_000, 1_000 + PWA_UPDATE_CHECK_INTERVAL_MS - 1)).toBe(false);
    expect(shouldAutoCheck(1_000, 1_000 + PWA_UPDATE_CHECK_INTERVAL_MS)).toBe(true);
    expect(shouldAutoCheck(1_000, 1_000 + 60_000, 60_000)).toBe(true);
  });
});
