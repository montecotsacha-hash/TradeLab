/**
 * Gestes tactiles façon application native :
 * - tirer vers le bas pour actualiser (pull-to-refresh) ;
 * - balayer horizontalement pour passer d'un onglet à l'autre.
 * Les calculs sont purs pour être testés sans navigateur.
 */

export const PULL_REFRESH_THRESHOLD = 68;
export const PULL_REFRESH_MAX = 112;
export const PULL_REFRESH_HOLD = 72;
export const PULL_REFRESH_DAMPING = 0.45;

/** Distance affichée (avec résistance élastique) pour un glissement vers le bas. */
export function pullDistance(rawDeltaY: number): number {
  if (!Number.isFinite(rawDeltaY) || rawDeltaY <= 0) return 0;
  return Math.min(PULL_REFRESH_MAX, rawDeltaY * PULL_REFRESH_DAMPING);
}

export function shouldTriggerPullRefresh(distance: number): boolean {
  return Number.isFinite(distance) && distance >= PULL_REFRESH_THRESHOLD;
}

export type SwipeDirection = 'next' | 'prev';

export interface SwipeSample {
  deltaX: number;
  deltaY: number;
  durationMs: number;
}

export interface SwipeOptions {
  threshold?: number;
  maxVertical?: number;
  maxDurationMs?: number;
}

/**
 * Un balayage rapide et surtout horizontal indique l'onglet voisin.
 * deltaX négatif (doigt vers la gauche) = onglet suivant ; positif = précédent.
 */
export function resolveTabSwipe(sample: SwipeSample, options: SwipeOptions = {}): SwipeDirection | null {
  const threshold = options.threshold ?? 64;
  const maxVertical = options.maxVertical ?? 48;
  const maxDurationMs = options.maxDurationMs ?? 700;
  const { deltaX, deltaY, durationMs } = sample;
  if (![deltaX, deltaY, durationMs].every(Number.isFinite)) return null;
  if (durationMs < 0 || durationMs > maxDurationMs) return null;
  if (Math.abs(deltaY) > maxVertical) return null;
  if (Math.abs(deltaX) < threshold) return null;
  if (Math.abs(deltaX) < Math.abs(deltaY) * 1.6) return null;
  return deltaX < 0 ? 'next' : 'prev';
}

/** Index de l'onglet voisin, sans bouclage aux extrémités. */
export function stepTab(currentIndex: number, direction: SwipeDirection | null, tabCount: number): number | null {
  if (direction === null || !Number.isInteger(currentIndex) || tabCount <= 0) return null;
  if (currentIndex < 0 || currentIndex >= tabCount) return null;
  const next = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
  return next >= 0 && next < tabCount ? next : null;
}

export interface SheetDismissSample {
  offsetY: number;
  velocityY: number;
  distanceThreshold?: number;
  velocityThreshold?: number;
  minFlickDistance?: number;
}

/**
 * Fermeture d'une feuille glissée vers le bas : assez loin, ou geste vif vers le bas.
 * velocityY est exprimé en pixels par seconde (valeur Framer Motion).
 */
export function shouldDismissSheet(sample: SheetDismissSample): boolean {
  const distanceThreshold = sample.distanceThreshold ?? 92;
  const velocityThreshold = sample.velocityThreshold ?? 650;
  const minFlickDistance = sample.minFlickDistance ?? 24;
  const { offsetY, velocityY } = sample;
  if (!Number.isFinite(offsetY) || !Number.isFinite(velocityY)) return false;
  if (offsetY <= 0) return false;
  if (offsetY >= distanceThreshold) return true;
  return offsetY >= minFlickDistance && velocityY >= velocityThreshold;
}
