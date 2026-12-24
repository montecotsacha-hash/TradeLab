/** Convertit une saisie française (« 1 234,56 ») en texte décimal sûr. */
export function normalizeDecimalInput(raw: string): string {
  return raw
    .trim()
    .replace(/\u00a0|\u202f|\s/g, '')
    .replace(/[−–—]/g, '-')
    .replace(',', '.')
    .replace(/^\+/, '');
}

/** Retourne null si la saisie n'est pas un nombre décimal fini. */
export function parseDecimalInput(raw: string): number | null {
  const normalized = normalizeDecimalInput(raw);
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
