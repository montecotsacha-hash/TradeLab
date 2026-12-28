import { useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { acknowledgeOfflineReady, applyPwaUpdate } from '../services/pwa';
import { usePwaState } from '../hooks/useNativeState';
import { useUI } from '../state/UIContext';

/**
 * Gère les messages liés au service worker :
 * - toast unique quand l'application est prête à fonctionner hors ligne ;
 * - bandeau « Nouvelle version prête » avec redémarrage fiable.
 */
export function PwaManager() {
  const { showToast } = useUI();
  const pwa = usePwaState();
  const offlineShownRef = useRef(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!pwa.offlineReady || offlineShownRef.current) return;
    offlineShownRef.current = true;
    acknowledgeOfflineReady();
    showToast('TradeLab est prêt à fonctionner hors ligne.', 'success');
  }, [pwa.offlineReady, showToast]);

  useEffect(() => {
    if (!pwa.needRefresh) setDismissed(false);
  }, [pwa.needRefresh]);

  if (!pwa.needRefresh || dismissed) return null;

  const handleRestart = async () => {
    const result = await applyPwaUpdate();
    if (result === 'up-to-date') {
      showToast('TradeLab est déjà à jour.', 'info');
    } else if (result === 'error') {
      showToast('Mise à jour impossible pour le moment. Réessayez.', 'error');
    } else if (result === 'unsupported') {
      showToast('Mise à jour indisponible sur cet appareil.', 'info');
    }
  };

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <span className="update-banner__icon" aria-hidden>
        <RefreshCw size={18} />
      </span>
      <div className="update-banner__body">
        <strong>Nouvelle version prête</strong>
        <span>
          {pwa.applying ? 'Redémarrage de TradeLab…' : 'Redémarrez pour profiter des dernières améliorations.'}
        </span>
      </div>
      <div className="update-banner__actions">
        <button
          type="button"
          className="update-banner__btn"
          onClick={() => void handleRestart()}
          disabled={pwa.applying}
        >
          {pwa.applying ? 'Redémarrage…' : 'Redémarrer'}
        </button>
        <button
          type="button"
          className="update-banner__close"
          aria-label="Plus tard"
          onClick={() => setDismissed(true)}
          disabled={pwa.applying}
        >
          <X size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
