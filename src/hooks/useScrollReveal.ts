import { useEffect, type RefObject } from 'react';

/**
 * Anime l'apparition des sections au défilement (reveal) dans le conteneur principal.
 * - Ajoute `.tl-reveal` puis `.is-revealed` quand l'élément entre dans la fenêtre.
 * - Les éléments déjà visibles apparaissent immédiatement, avec un léger décalage en cascade.
 * - En mode « animations réduites », le CSS force l'affichage sans mouvement.
 * - Un MutationObserver prend en charge les contenus montés plus tard (pages, onglets, détails).
 */
export function useScrollReveal(containerRef: RefObject<HTMLElement | null>, refreshKey: string): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    if (typeof IntersectionObserver === 'undefined' || typeof MutationObserver === 'undefined') return;

    const selector = '.page > *, .duo-unit';
    let batchIndex = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          element.classList.add('is-revealed');
          observer.unobserve(element);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );

    const register = () => {
      const nodes = root.querySelectorAll<HTMLElement>(selector);
      for (const element of nodes) {
        if (element.dataset.revealBound === 'true') continue;
        // Les onglets inactifs restent montés : on les observe aussi, ils se révèlent à l'affichage.
        if (element.classList.contains('tl-reveal') || element.classList.contains('duo-player')) continue;
        element.dataset.revealBound = 'true';
        element.classList.add('tl-reveal');
        element.style.setProperty('--reveal-delay', `${(batchIndex % 5) * 65}ms`);
        batchIndex += 1;
        observer.observe(element);
      }
    };

    register();

    // Filet de sécurité : si l'observateur n'a pas encore réagi, les éléments déjà dans la fenêtre s'affichent.
    const raf = requestAnimationFrame(() => {
      const viewport = window.innerHeight || 800;
      root.querySelectorAll<HTMLElement>('.tl-reveal:not(.is-revealed)').forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top < viewport && rect.bottom > 0) element.classList.add('is-revealed');
      });
    });

    const mutation = new MutationObserver((records) => {
      for (const record of records) {
        if (record.addedNodes.length > 0) {
          register();
          break;
        }
      }
    });
    mutation.observe(root, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
      mutation.disconnect();
      observer.disconnect();
    };
  }, [containerRef, refreshKey]);
}
