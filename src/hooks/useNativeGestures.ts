import { useEffect, useRef, useState } from 'react';
import {
  PULL_REFRESH_HOLD,
  pullDistance,
  resolveTabSwipe,
  shouldTriggerPullRefresh,
  type SwipeDirection,
} from '../services/gestures';

const PULL_BLOCK_SELECTOR =
  '.overlay, input, textarea, select, [contenteditable="true"], [data-no-pull-refresh]';
const SWIPE_BLOCK_SELECTOR =
  '.overlay, .bottom-nav, .nav-rail, .topbar, input, textarea, select, [contenteditable="true"], [data-no-swipe], .price-chart, .sparkline, .recharts-wrapper, [role="slider"]';

function isScrollLocked(): boolean {
  return typeof document !== 'undefined' && document.body.style.overflow === 'hidden';
}

function isBlockedTarget(target: EventTarget | null, selector: string): boolean {
  return target instanceof Element && Boolean(target.closest(selector));
}

/** Les zones qui défilent horizontalement (filtres, onglets, graphiques) gardent leur geste natif. */
function isInsideHorizontalScroller(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  let node: Element | null = target;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node instanceof HTMLElement && node.scrollWidth > node.clientWidth + 8) {
      const overflowX = window.getComputedStyle(node).overflowX;
      if (overflowX === 'auto' || overflowX === 'scroll') return true;
    }
    node = node.parentElement;
  }
  return false;
}

export interface PullToRefreshState {
  distance: number;
  refreshing: boolean;
}

/**
 * Tirer vers le bas en haut de page pour actualiser (comme une application Android).
 * Le geste est ignoré dans les feuilles, les champs et les zones qui défilent horizontalement.
 */
export function usePullToRefresh(options: {
  enabled: boolean;
  onRefresh: () => Promise<void> | void;
  onComplete?: () => void;
}): PullToRefreshState {
  const { enabled } = options;
  const onRefreshRef = useRef(options.onRefresh);
  onRefreshRef.current = options.onRefresh;
  const onCompleteRef = useRef(options.onComplete);
  onCompleteRef.current = options.onComplete;
  const [distance, setDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const refreshingRef = useRef(false);
  refreshingRef.current = refreshing;
  const gestureRef = useRef({ tracking: false, startX: 0, startY: 0, distance: 0 });

  useEffect(() => {
    if (!enabled) {
      gestureRef.current = { tracking: false, startX: 0, startY: 0, distance: 0 };
      setDistance(0);
      return;
    }

    const handleStart = (event: TouchEvent) => {
      gestureRef.current = { tracking: false, startX: 0, startY: 0, distance: 0 };
      if (refreshingRef.current || event.touches.length !== 1) return;
      if (isScrollLocked() || window.scrollY > 0) return;
      if (isBlockedTarget(event.target, PULL_BLOCK_SELECTOR) || isInsideHorizontalScroller(event.target)) return;
      const touch = event.touches[0];
      gestureRef.current = { tracking: true, startX: touch.clientX, startY: touch.clientY, distance: 0 };
    };

    const handleMove = (event: TouchEvent) => {
      const gesture = gestureRef.current;
      if (!gesture.tracking || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const deltaX = touch.clientX - gesture.startX;
      const deltaY = touch.clientY - gesture.startY;
      if (deltaY <= 0 || Math.abs(deltaX) > Math.abs(deltaY) || isScrollLocked() || window.scrollY > 0) {
        if (gesture.distance !== 0) {
          gesture.distance = 0;
          setDistance(0);
        }
        // Laisse le geste à la page (défilement vers le haut ou balayage d'onglet).
        if (deltaY < -12 || (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 12)) gesture.tracking = false;
        return;
      }
      const next = pullDistance(deltaY);
      if (next !== gesture.distance) {
        gesture.distance = next;
        setDistance(next);
      }
    };

    const finish = (trigger: boolean) => {
      const gesture = gestureRef.current;
      if (!gesture.tracking) return;
      gesture.tracking = false;
      const shouldRefresh = trigger && shouldTriggerPullRefresh(gesture.distance);
      gesture.distance = 0;
      if (!shouldRefresh) {
        setDistance(0);
        return;
      }
      setDistance(PULL_REFRESH_HOLD);
      setRefreshing(true);
      refreshingRef.current = true;
      void (async () => {
        try {
          await onRefreshRef.current();
        } catch {
          // Le rafraîchissement ne doit jamais bloquer l'interface.
        } finally {
          refreshingRef.current = false;
          setRefreshing(false);
          setDistance(0);
          onCompleteRef.current?.();
        }
      })();
    };

    const handleEnd = () => finish(true);
    const handleCancel = () => finish(false);

    window.addEventListener('touchstart', handleStart, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('touchend', handleEnd, { passive: true });
    window.addEventListener('touchcancel', handleCancel, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleStart);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('touchcancel', handleCancel);
      gestureRef.current = { tracking: false, startX: 0, startY: 0, distance: 0 };
    };
  }, [enabled]);

  return { distance, refreshing };
}

/**
 * Balayer horizontalement sur une page principale pour passer à l'onglet voisin.
 * Les graphiques, champs, feuilles et zones à défilement horizontal sont exclus.
 */
export function useTabSwipe(options: { enabled: boolean; onSwipe: (direction: SwipeDirection) => void }): void {
  const enabledRef = useRef(options.enabled);
  enabledRef.current = options.enabled;
  const onSwipeRef = useRef(options.onSwipe);
  onSwipeRef.current = options.onSwipe;

  useEffect(() => {
    let tracking = false;
    let startX = 0;
    let startY = 0;
    let startTime = 0;

    const handleStart = (event: TouchEvent) => {
      tracking = false;
      if (!enabledRef.current || event.touches.length !== 1) return;
      if (isScrollLocked() || isBlockedTarget(event.target, SWIPE_BLOCK_SELECTOR) || isInsideHorizontalScroller(event.target)) return;
      const touch = event.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = performance.now();
      tracking = true;
    };

    const handleEnd = (event: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const touch = event.changedTouches[0];
      if (!touch || !enabledRef.current) return;
      const direction = resolveTabSwipe({
        deltaX: touch.clientX - startX,
        deltaY: touch.clientY - startY,
        durationMs: performance.now() - startTime,
      });
      if (direction) onSwipeRef.current(direction);
    };

    const handleCancel = () => {
      tracking = false;
    };

    window.addEventListener('touchstart', handleStart, { passive: true });
    window.addEventListener('touchend', handleEnd, { passive: true });
    window.addEventListener('touchcancel', handleCancel, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleStart);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('touchcancel', handleCancel);
    };
  }, []);
}
