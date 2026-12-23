import { useMemo, useSyncExternalStore } from 'react';

export type TabRouteName = 'home' | 'markets' | 'simulator' | 'journal' | 'academy';

export type Route =
  | { name: 'home' }
  | { name: 'markets' }
  | { name: 'simulator' }
  | { name: 'journal' }
  | { name: 'academy' }
  | { name: 'asset'; id: string; from: TabRouteName | null }
  | { name: 'transaction'; id: string }
  | { name: 'lesson'; id: string }
  | { name: 'coach'; lessonId: string | null; draft: string | null }
  | { name: 'settings'; section: string | null }
  | { name: 'not-found'; path: string };

const TAB_NAMES: TabRouteName[] = ['home', 'markets', 'simulator', 'journal', 'academy'];

function subscribe(callback: () => void): () => void {
  window.addEventListener('hashchange', callback);
  window.addEventListener('popstate', callback);
  return () => {
    window.removeEventListener('hashchange', callback);
    window.removeEventListener('popstate', callback);
  };
}

function getSnapshot(): string {
  return window.location.hash;
}

function decodePart(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseRoute(hash: string): Route {
  const raw = (hash || '').replace(/^#/, '') || '/home';
  const [pathPart, queryPart = ''] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean).map(decodePart);
  const query = new URLSearchParams(queryPart);

  if (segments.length === 0) return { name: 'home' };
  const [first, second, third] = segments;

  if (segments.length === 1 && (TAB_NAMES as string[]).includes(first)) {
    return { name: first as TabRouteName } as Route;
  }
  if (first === 'asset' && second) {
    const from = query.get('from');
    return {
      name: 'asset',
      id: second,
      from: from && (TAB_NAMES as string[]).includes(from) ? (from as TabRouteName) : null,
    };
  }
  if (first === 'journal' && second === 'tx' && third) {
    return { name: 'transaction', id: third };
  }
  if (first === 'academy' && second === 'lesson' && third) {
    return { name: 'lesson', id: third };
  }
  if (first === 'academy' && second === 'coach') {
    const draft = query.get('q');
    return { name: 'coach', lessonId: query.get('lesson'), draft: draft ? draft.slice(0, 600) : null };
  }
  if (first === 'settings') {
    return { name: 'settings', section: query.get('section') };
  }
  return { name: 'not-found', path: pathPart };
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getSnapshot, () => '#/home');
  return useMemo(() => parseRoute(hash), [hash]);
}

export function navigate(to: string, options: { replace?: boolean } = {}): void {
  const normalized = to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`;
  if (normalized === window.location.hash) return;
  if (options.replace) {
    const url = `${window.location.pathname}${window.location.search}${normalized}`;
    window.history.replaceState(null, '', url);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = normalized;
  }
}

export function tabOf(route: Route): TabRouteName | null {
  return (TAB_NAMES as string[]).includes(route.name) ? (route.name as TabRouteName) : null;
}

export function routeTitle(route: Route): string {
  switch (route.name) {
    case 'home':
      return 'Accueil';
    case 'markets':
      return 'Marchés';
    case 'simulator':
      return 'Simulateur';
    case 'journal':
      return 'Journal';
    case 'academy':
      return 'Academy';
    case 'asset':
      return 'Fiche actif';
    case 'transaction':
      return 'Détail de l’opération';
    case 'lesson':
      return 'Leçon';
    case 'coach':
      return 'TradeCoach';
    case 'settings':
      return 'Paramètres';
    default:
      return 'Page introuvable';
  }
}

export function assetRoute(assetId: string, from?: TabRouteName): string {
  return `/asset/${encodeURIComponent(assetId)}${from ? `?from=${from}` : ''}`;
}

export function txRoute(txId: string): string {
  return `/journal/tx/${encodeURIComponent(txId)}`;
}

export function lessonRoute(lessonId: string): string {
  return `/academy/lesson/${encodeURIComponent(lessonId)}`;
}

export function coachRoute(lessonId?: string | null): string {
  return `/academy/coach${lessonId ? `?lesson=${encodeURIComponent(lessonId)}` : ''}`;
}

export function settingsRoute(section?: string): string {
  return `/settings${section ? `?section=${encodeURIComponent(section)}` : ''}`;
}
