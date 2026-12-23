import { useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { applyPwaUpdate, markOfflineToastShown } from '../services/pwa';
import { usePwaState } from '../hooks/useNativeState';
import { useUI } from '../state/UIContext';

/**
 * Gère les messages liés au service worker :
 * - toast unique quand l'application est prête à fonctionner hors ligne ;
 * - bandeau « Nouvelle version disponible » avec redémarrage immédiat.
 */
export function PwaManager() {
  const { showToast } = useUI();
  const pwa = usePwaState();
  const offlineShownRef = useRef(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!pwa.offlineReady || offlineShownRef.current) return;
    offlineShownRef.current = true;
    markOfflineToastShown();
    showToast('TradeLab est prêt à fonctionner hors ligne.', 'success');
  }, [pwa.offlineReady, showToast]);

  useEffect(() => {
    if (!pwa.needRefresh) setDismissed(false);
  }, [pwa.needRefresh]);

  if (!pwa.needRefresh || dismissed) return null;

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <span className="update-banner__icon" aria-hidden>
        <RefreshCw size={18} />
      </span>
      <div className="update-banner__body">
        <strong>Nouvelle version disponible</strong>
        <span>Redémarrez pour profiter des dernières améliorations.</span>
      </div>
      <div className="update-banner__actions">
        <button type="button" className="update-banner__btn" onClick={() => void applyPwaUpdate()}>
          Redémarrer
        </button>
        <button type="button" className="update-banner__close" aria-label="Plus tard" onClick={() => setDismissed(true)}>
          <X size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
