import { useSyncExternalStore } from 'react';
import { getNativeSnapshot, subscribeNative } from '../services/native';
import { getPwaSnapshot, subscribePwa } from '../services/pwa';
import { getAppUpdateSnapshot, subscribeAppUpdate } from '../services/appUpdate';

/** État natif (plateforme, mode autonome, invite d'installation). */
export function useNativeState() {
  return useSyncExternalStore(subscribeNative, getNativeSnapshot, getNativeSnapshot);
}

/** État du service worker (mise à jour disponible, prêt hors ligne). */
export function usePwaState() {
  return useSyncExternalStore(subscribePwa, getPwaSnapshot, getPwaSnapshot);
}

/** État de détection d'une nouvelle release TradeLab. */
export function useAppUpdateState() {
  return useSyncExternalStore(subscribeAppUpdate, getAppUpdateSnapshot, getAppUpdateSnapshot);
}
