import type { CompactLessonSpec } from '../builders';

export type DrillBody = Omit<CompactLessonSpec, 'id' | 'moduleId' | 'title' | 'shortDescription'>;

/** Générateur pseudo-aléatoire déterministe : chaque atelier garde les mêmes chiffres. */
export function mulberry32(seed: number): () => number {
  let state = (seed + 0x6d2b79f5) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: () => number, values: readonly T[]): T {
  return values[Math.floor(rng() * values.length) % values.length];
}

/** Entier aléatoire inclusif. */
export function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** Formatage français avec espace fine insécable pour les milliers. */
export function fr(value: number, decimals = 2): string {
  return value.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function pct(value: number, decimals = 2): string {
  return `${fr(value, decimals)} %`;
}
