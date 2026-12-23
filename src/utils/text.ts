/** Minuscules, sans accents ni ponctuation, pour la recherche et le moteur du Coach. */
export function normalizeText(input: string): string {
  return input
    .toLocaleLowerCase('fr-FR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function containsWholePhrase(haystack: string, needle: string): boolean {
  const normalizedNeedle = normalizeText(needle);
  if (!normalizedNeedle) return false;
  const padded = ` ${haystack} `;
  return padded.includes(` ${normalizedNeedle} `);
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function initialsFromName(name: string, fallback = 'TL'): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase('fr-FR');
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase('fr-FR');
}
