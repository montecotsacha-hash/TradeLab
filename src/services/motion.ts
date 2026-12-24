import { createContext, useContext, useEffect, useState } from 'react';

/** Préférence d'animations résolue par AppTheme (vrai = animations réduites). */
export const AppMotionContext = createContext<boolean | null>(null);

/**
 * Préférence d'animations lue hors contexte : data-motion (écrit par AppTheme), sinon préférence de l'appareil.
 * « Complètes » s'impose même si l'appareil réduit les animations ; « Système » tient compte de l'appareil.
 */
export function appPrefersReducedMotion(): boolean {
  if (typeof document === 'undefined') return false;
  const mode = document.documentElement.dataset.motion;
  if (mode === 'reduced') return true;
  if (mode === 'full') return false;
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Préférence d'animations effective de TradeLab.
 * Dans l'application, lit le contexte fourni par AppTheme (réglage « Animations »), mis à jour dès le rendu.
 * Hors provider, retombe sur data-motion puis sur la préférence de l'appareil.
 */
export function useAppReducedMotion(): boolean {
  const context = useContext(AppMotionContext);
  const [fallback, setFallback] = useState(appPrefersReducedMotion);

  useEffect(() => {
    if (context !== null || typeof document === 'undefined') return;
    const update = () => setFallback(appPrefersReducedMotion());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    return () => observer.disconnect();
  }, [context]);

  return context ?? fallback;
}
