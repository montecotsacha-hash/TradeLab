/**
 * Partage entrant Android (Web Share Target) :
 * un texte ou un lien partagé depuis une autre application ouvre TradeCoach
 * avec un brouillon prérempli. Rien n'est envoyé à l'extérieur.
 */

export const SHARE_TARGET_PATH = '/share-target';
export const MAX_COACH_DRAFT_LENGTH = 500;

export interface SharedContent {
  title?: string | null;
  text?: string | null;
  url?: string | null;
}

function clean(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

/** Assemble un brouillon lisible (texte prioritaire, sinon titre), suivi du lien. */
export function buildCoachDraftFromShare(input: SharedContent, maxLength = MAX_COACH_DRAFT_LENGTH): string {
  const text = clean(input.text);
  const title = clean(input.title);
  const rawUrl = clean(input.url);
  const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
  const parts: string[] = [];
  if (text) parts.push(text);
  else if (title) parts.push(title);
  if (url && !parts.some((part) => part.includes(url))) parts.push(url);
  if (parts.length === 0) return '';
  const draft = parts.join(' ');
  if (draft.length <= maxLength) return draft;
  return `${draft.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function isShareTargetLocation(location: { pathname: string }): boolean {
  return location.pathname.replace(/\/+$/, '').endsWith(SHARE_TARGET_PATH);
}

function buildCoachHash(draft: string): string {
  return draft ? `/academy/coach?q=${encodeURIComponent(draft)}` : '/academy/coach';
}

/**
 * Transforme une URL `/share-target?title=…&text=…&url=…` en URL hash vers
 * TradeCoach. Retourne null si l'URL n'est pas une cible de partage.
 */
export function buildShareTargetRedirect(currentUrl: string): string | null {
  try {
    const parsed = new URL(currentUrl);
    if (!isShareTargetLocation({ pathname: parsed.pathname })) return null;
    const draft = buildCoachDraftFromShare({
      title: parsed.searchParams.get('title'),
      text: parsed.searchParams.get('text'),
      url: parsed.searchParams.get('url'),
    });
    const basePath = parsed.pathname.replace(/share-target\/?$/, '') || '/';
    return `${parsed.origin}${basePath}#${buildCoachHash(draft)}`;
  } catch {
    return null;
  }
}

/**
 * À appeler au démarrage (main.tsx) : si la page a été ouverte par le partage
 * Android, remplace l'URL par la route TradeCoach correspondante.
 */
export function captureShareTarget(): string | null {
  if (typeof window === 'undefined') return null;
  const redirect = buildShareTargetRedirect(window.location.href);
  if (!redirect) return null;
  try {
    window.history.replaceState(null, '', redirect);
  } catch {
    return null;
  }
  return redirect;
}
