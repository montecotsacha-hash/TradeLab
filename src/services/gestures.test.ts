import { describe, expect, it } from 'vitest';
import {
  PULL_REFRESH_HOLD,
  PULL_REFRESH_MAX,
  PULL_REFRESH_THRESHOLD,
  pullDistance,
  resolveTabSwipe,
  shouldTriggerPullRefresh,
  stepTab,
} from './gestures';

describe('Gestes tactiles natifs', () => {
  it('calcule la distance de tirage avec résistance et plafond', () => {
    expect(pullDistance(-40)).toBe(0);
    expect(pullDistance(0)).toBe(0);
    expect(pullDistance(Number.NaN)).toBe(0);
    expect(pullDistance(100)).toBeCloseTo(45, 5);
    expect(pullDistance(10_000)).toBe(PULL_REFRESH_MAX);
    expect(PULL_REFRESH_HOLD).toBeGreaterThanOrEqual(PULL_REFRESH_THRESHOLD);
  });

  it('déclenche l’actualisation seulement au-delà du seuil', () => {
    expect(shouldTriggerPullRefresh(0)).toBe(false);
    expect(shouldTriggerPullRefresh(PULL_REFRESH_THRESHOLD - 0.1)).toBe(false);
    expect(shouldTriggerPullRefresh(PULL_REFRESH_THRESHOLD)).toBe(true);
    expect(shouldTriggerPullRefresh(PULL_REFRESH_MAX + 20)).toBe(true);
    expect(shouldTriggerPullRefresh(Number.NaN)).toBe(false);
  });

  it('reconnaît un balayage horizontal rapide vers l’onglet voisin', () => {
    expect(resolveTabSwipe({ deltaX: -90, deltaY: 8, durationMs: 220 })).toBe('next');
    expect(resolveTabSwipe({ deltaX: 90, deltaY: -10, durationMs: 250 })).toBe('prev');
    // Seuil personnalisé.
    expect(resolveTabSwipe({ deltaX: 50, deltaY: 0, durationMs: 200 }, { threshold: 48 })).toBe('prev');
  });

  it('ignore les gestes trop courts, trop lents, trop verticaux ou diagonaux', () => {
    expect(resolveTabSwipe({ deltaX: -30, deltaY: 0, durationMs: 200 })).toBeNull();
    expect(resolveTabSwipe({ deltaX: -140, deltaY: 0, durationMs: 900 })).toBeNull();
    expect(resolveTabSwipe({ deltaX: -90, deltaY: 70, durationMs: 220 })).toBeNull();
    expect(resolveTabSwipe({ deltaX: -70, deltaY: 60, durationMs: 220 })).toBeNull();
    expect(resolveTabSwipe({ deltaX: Number.NaN, deltaY: 0, durationMs: 200 })).toBeNull();
    expect(resolveTabSwipe({ deltaX: -90, deltaY: 0, durationMs: 0 })).toBe('next');
  });

  it('passe à l’onglet voisin sans sortir de la plage', () => {
    expect(stepTab(0, 'next', 5)).toBe(1);
    expect(stepTab(2, 'prev', 5)).toBe(1);
    expect(stepTab(0, 'prev', 5)).toBeNull();
    expect(stepTab(4, 'next', 5)).toBeNull();
    expect(stepTab(2, null, 5)).toBeNull();
    expect(stepTab(1.5, 'next', 5)).toBeNull();
    expect(stepTab(5, 'prev', 5)).toBeNull();
    expect(stepTab(0, 'next', 0)).toBeNull();
  });
});
