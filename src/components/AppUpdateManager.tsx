import { useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { applyAppUpdate } from '../services/appUpdate';
import { hasNativeBridge } from '../services/native';
import { useAppUpdateState } from '../hooks/useNativeState';
import { useUI } from '../state/UIContext';

export function AppUpdateManager() {
  const update = useAppUpdateState();
  const { showToast } = useUI();
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!update.available) setDismissed(false);
  }, [update.available]);

  // Le bandeau de release concerne l'APK Android ; la PWA a son propre bandeau de mise à jour.
  if (!hasNativeBridge() || !update.available || update.dismissed || dismissed || !update.info) return null;

  const handleUpdate = async () => {
    setBusy(true);
    try {
      const outcome = await applyAppUpdate();
      if (outcome === 'opened') {
        showToast('Téléchargement de la mise à jour ouvert. Installez le fichier une fois prêt.', 'success');
        setDismissed(true);
      } else if (outcome === 'unavailable') {
        showToast('Mise à jour indisponible pour le moment.', 'info');
      } else {
        showToast('Impossible d’ouvrir le téléchargement. Ouvrez la page GitHub de la version.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <span className="update-banner__icon" aria-hidden>
        <RefreshCw size={18} />
      </span>
      <div className="update-banner__body">
        <strong>Nouvelle version TradeLab {update.info.version}</strong>
        <span>Téléchargez l’APK pour installer la mise à jour.</span>
      </div>
      <div className="update-banner__actions">
        <button type="button" className="update-banner__btn" onClick={() => void handleUpdate()} disabled={busy}>
          <Download size={16} aria-hidden />
          {busy ? 'Ouverture…' : 'Télécharger'}
        </button>
        <button type="button" className="update-banner__close" aria-label="Plus tard" onClick={() => setDismissed(true)}>
          <X size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}