const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** Identifiant local unique et lisible, sans dépendance externe. */
export function createId(prefix = 'id'): string {
  const cryptoApi = globalThis.crypto as Crypto | undefined;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return `${prefix}_${cryptoApi.randomUUID()}`;
  }
  let random = '';
  for (let i = 0; i < 16; i += 1) {
    random += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}
